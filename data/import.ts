import { mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { $ } from "bun"
import config from "../cloudflare.config.ts"
import { encodeRow, jobKey, type SqlRow, type SqlValue, toSql } from "../db/rows.ts"
import { officialGroupSchema, salarySchema } from "../db/schema.ts"
import { JOBS } from "./jobs.ts"
import official from "./official-pay.json"
import salaries from "./salaries.json"

const where = process.argv.includes("--remote") ? [] : ["--local"]
const database = config.worker.env.DB.id

const literal = (value: SqlValue) => (value === null ? "NULL" : typeof value === "number" ? String(value) : `'${value.replaceAll("'", "''")}'`)
const insert = (table: string, row: SqlRow) => `INSERT INTO ${table} (${Object.keys(row)}) VALUES (${Object.values(row).map(literal)});`

const people = salaries.map((row) => toSql(salarySchema.parse(row)))
const groups = official.map((row) => officialGroupSchema.parse(row))
const codes = new Set(groups.map(({ ssyk }) => ssyk))
const jobs = Object.entries(JOBS).flatMap(([job_title, { english, field, ssyk }]) => (ssyk && codes.has(ssyk) ? [{ job_key: jobKey(job_title), job_title, job_title_en: english, field, ssyk }] : []))

const statements = [
  "DELETE FROM salary_history WHERE salary_id IN (SELECT id FROM salaries WHERE source = 'reddit');",
  "DELETE FROM salaries WHERE source = 'reddit';",
  "DELETE FROM official_jobs;",
  "DELETE FROM official_groups;",
  ...people.flatMap(({ salary, history }) => [insert("salaries", salary), ...history.map((entry) => insert("salary_history", entry))]),
  ...groups.map((group) => insert("official_groups", encodeRow(Object.keys(group), group))),
  ...jobs.map((job) => insert("official_jobs", job)),
]

const folder = await mkdtemp(join(tmpdir(), "bag-rows-"))
await Bun.write(join(folder, `${Date.now()}_rows.sql`), statements.join("\n"))
await $`bunx cf d1 migrations apply ${database} --dir db/migrations ${where}`
await $`bunx cf d1 migrations apply ${database} --dir ${folder} --table row_imports ${where}`
await rm(folder, { recursive: true })
console.log(`${people.length} salaries, ${people.reduce((sum, { history }) => sum + history.length, 0)} earlier salaries, ${groups.length} official groups, ${jobs.length} official jobs`)
