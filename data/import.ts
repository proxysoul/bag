import { mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { $ } from "bun"
import config from "../cloudflare.config.ts"
import { OFFICIAL_PAY_COLUMNS, type SqlRow, type SqlValue, toSql } from "../db/rows.ts"
import { officialPaySchema, salarySchema } from "../db/schema.ts"
import official from "./official-pay.json"
import salaries from "./salaries.json"

const where = process.argv.includes("--remote") ? [] : ["--local"]
const database = config.worker.env.DB.id

const literal = (value: SqlValue) => (value === null ? "NULL" : typeof value === "number" ? String(value) : `'${value.replaceAll("'", "''")}'`)
const insert = (table: string, row: SqlRow) => `INSERT INTO ${table} (${Object.keys(row)}) VALUES (${Object.values(row).map(literal)});`

const people = salaries.map((row) => toSql(salarySchema.parse(row)))
const statistics = official.map((row) => officialPaySchema.parse(row))

const statements = [
  "DELETE FROM salary_history WHERE salary_id IN (SELECT id FROM salaries WHERE source = 'reddit');",
  "DELETE FROM salaries WHERE source = 'reddit';",
  "DELETE FROM official_pay;",
  ...people.flatMap(({ salary, history }) => [insert("salaries", salary), ...history.map((entry) => insert("salary_history", entry))]),
  ...statistics.map((row) => insert("official_pay", Object.fromEntries(OFFICIAL_PAY_COLUMNS.map((column) => [column, row[column as keyof typeof row]])))),
]

const folder = await mkdtemp(join(tmpdir(), "bag-rows-"))
await Bun.write(join(folder, `${Date.now()}_rows.sql`), statements.join("\n"))
await $`bunx cf d1 migrations apply ${database} --dir db/migrations ${where}`
await $`bunx cf d1 migrations apply ${database} --dir ${folder} --table row_imports ${where}`
await rm(folder, { recursive: true })
console.log(`${people.length} salaries, ${people.reduce((sum, { history }) => sum + history.length, 0)} earlier salaries, ${statistics.length} official rows`)
