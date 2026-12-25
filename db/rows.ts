import { AGE_RANGES, historySchema, officialPaySchema, salarySchema, submissionSchema, type Salary } from "./schema.ts"

export type SqlValue = string | number | null
export type SqlRow = Record<string, SqlValue>

const JSON_COLUMNS = ["variable_pay_kinds", "benefits", "unsure_fields"]
const BOOLEAN_COLUMNS = ["unsure", "collective_agreement"]
const HOURS_PER_MONTH = 165
const DAYS_PER_MONTH = 21

export const SALARY_COLUMNS = Object.keys(salarySchema.shape).filter((column) => column !== "history")
export const OFFICIAL_PAY_COLUMNS = Object.keys(officialPaySchema.shape)
export const HISTORY_COLUMNS = ["salary_id", "step", ...Object.keys(historySchema.shape)]

const encode = (value: unknown): SqlValue => {
  if (value === null || value === undefined) return null
  if (typeof value === "boolean") return value ? 1 : 0
  if (typeof value === "object") return JSON.stringify(value)
  return value as string | number
}

const encodeRow = (columns: string[], values: Record<string, unknown>): SqlRow =>
  Object.fromEntries(columns.map((column) => [column, encode(values[column])]))

const decode = (row: SqlRow) =>
  Object.fromEntries(
    Object.entries(row).map(([column, value]) => {
      if (JSON_COLUMNS.includes(column)) return [column, JSON.parse(String(value))]
      if (BOOLEAN_COLUMNS.includes(column)) return [column, value === null ? null : value === 1]
      return [column, value]
    }),
  )

export const jobKey = (title: string) =>
  title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

export const ageRange = (age: number | null): Salary["age_range"] =>
  age === null ? null : AGE_RANGES[Math.min(Math.floor((age - 15) / 5), AGE_RANGES.length - 1)]

export const monthlySek = ({ amount, currency, period }: Pick<Salary, "amount" | "currency" | "period">) => {
  if (currency !== "SEK") return null
  const factor = { hour: HOURS_PER_MONTH, day: DAYS_PER_MONTH, month: 1, year: 1 / 12 }[period]
  return Math.round(amount * factor)
}

export const fromSubmission = (input: unknown, now = new Date()): Salary => {
  const submission = submissionSchema.parse(input)
  return salarySchema.parse({
    ...submission,
    id: crypto.randomUUID(),
    source: "site",
    posted_month: now.toISOString().slice(0, 7),
    monthly_sek: monthlySek(submission),
    job_key: jobKey(submission.job_title),
    age_range: ageRange(submission.age),
  })
}

export const toSql = (salary: Salary) => ({
  salary: encodeRow(SALARY_COLUMNS, salary),
  history: salary.history.map((entry, step) => encodeRow(HISTORY_COLUMNS, { ...entry, salary_id: salary.id, step })),
})

export const fromSql = (salaries: SqlRow[], history: SqlRow[]): Salary[] => {
  const steps = Map.groupBy(history, (entry) => entry.salary_id)
  return salaries.map((row) =>
    salarySchema.parse({
      ...decode(row),
      history: (steps.get(row.id) ?? []).sort((a, b) => Number(a.step) - Number(b.step)).map(decode),
    }),
  )
}
