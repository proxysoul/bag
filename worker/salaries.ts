import { fromSubmission, jobKey, monthlySek, type SqlRow, toSql } from '../db/rows.ts'
import { FIELDS, type Field, type OfficialGroup, REGIONS, type Region, type Salary, submissionSchema } from '../db/schema.ts'
import { LEAST_PAY, MOST_PAY, MOST_YEARS, type NewSalary, OTHER_JOB, type Wire } from '../src/data/types.ts'
import { strings } from '../src/strings'
import { added } from './added'
import { readRates } from './rates'
import { remember } from './remember'

type Now = { monthly_sek: number } & Pick<Salary, 'id' | 'posted_month' | 'job_key' | 'job_title' | 'job_title_en' | 'field' | 'region' | 'years_experience'>
type Past = Pick<Salary, 'amount' | 'currency' | 'period'> & {
  salary_id: string
  year: number | null
  years_experience: number | null
  job_title: string | null
}

const SHOWN_AT_ONCE = 2023

type StoredGroup = Omit<OfficialGroup, 'years' | 'detail'> & { years: string; detail: string }
type OfficialJob = { job_key: string; job_title: string; job_title_en: string; field: Field; ssyk: string }

const choices = (labels: Record<string, string>) => Object.entries(labels).map(([key, label]) => ({ key, label }))

const FRESH = 60_000

export const salaries = remember(FRESH, async (db): Promise<{ wire: Omit<Wire, 'added' | 'home' | 'detail'>; details: Map<string, OfficialGroup> }> => {
  const [stored, history, scb, titles, exchange, github] = await db.batch([
    db.prepare(
      "SELECT id, posted_month, monthly_sek, job_key, job_title, job_title_en, field, region, years_experience FROM salaries WHERE source = 'reddit' AND monthly_sek IS NOT NULL ORDER BY posted_month, id",
    ),
    db.prepare(
      'SELECT salary_id, year, years_experience, amount, currency, period, job_title FROM salary_history WHERE year IS NOT NULL ORDER BY salary_id, step',
    ),
    db.prepare('SELECT ssyk, name, name_en, employees, years, detail FROM official_groups ORDER BY ssyk'),
    db.prepare('SELECT job_key, job_title, job_title_en, field, ssyk FROM official_jobs ORDER BY job_title'),
    db.prepare('SELECT rates FROM exchange'),
    db.prepare('SELECT stars FROM github'),
  ])
  const now = stored.results as Now[]
  const past = Map.groupBy(history.results as Past[], (entry) => entry.salary_id)

  const details = new Map(
    (scb.results as StoredGroup[]).map((row) => [row.ssyk, { ...row, years: JSON.parse(row.years), detail: JSON.parse(row.detail) } as OfficialGroup]),
  )
  const codes = [...details.keys()]
  const known = titles.results as OfficialJob[]
  const groupOf = new Map(known.map(({ job_key, ssyk }) => [job_key, codes.indexOf(ssyk)]))
  const groups = [...details.values()].map(({ ssyk, employees, years }): Wire['groups'][number] => [
    ssyk,
    employees,
    years.filter(([year]) => year >= SHOWN_AT_ONCE),
  ])

  const jobs: Wire['jobs'] = []
  const places = new Map<string, number>()
  const jobAt = (key: string, label: string, english: string | null, field: Field) => {
    const known = places.get(key)
    if (known !== undefined) return known
    places.set(key, jobs.length)
    return jobs.push({ key, label, english, field, group: groupOf.get(key) ?? null }) - 1
  }
  const regions = choices(REGIONS)
  const regionAt = (region: Region | null) => regions.findIndex(({ key }) => key === region)

  for (const row of now) jobAt(row.job_key, row.job_title, row.job_title_en, row.field)
  const rows: Wire['rows'] = now.flatMap((row, person) => {
    const region = regionAt(row.region)
    const year = Number(row.posted_month.slice(0, 4))
    const earlier = (past.get(row.id) ?? []).flatMap((entry): Wire['rows'] => {
      const amount = monthlySek(entry)
      if (!amount || !entry.year || entry.year >= year) return []
      const job = entry.job_title
        ? jobAt(jobKey(entry.job_title), entry.job_title, null, row.field)
        : jobAt(row.job_key, row.job_title, row.job_title_en, row.field)
      return [[person, job, region, entry.years_experience, amount, String(entry.year), 0]]
    })
    return [
      ...earlier,
      [person, jobAt(row.job_key, row.job_title, row.job_title_en, row.field), region, row.years_experience, row.monthly_sek, row.posted_month, 1],
    ]
  })

  for (const { job_key, job_title, job_title_en, field } of known) jobAt(job_key, job_title, job_title_en, field)
  for (const [field, english] of Object.entries(FIELDS) as [Field, string][])
    jobAt(OTHER_JOB + field.replace('_', '-'), `Annat jobb: ${strings.sv.fields[field]}`, `Other job: ${english}`, field)

  return {
    details,
    wire: {
      jobs,
      fields: choices(FIELDS),
      regions,
      rows,
      groups,
      stars: (github.results as { stars: number | null }[])[0].stars,
      rates: readRates((exchange.results as { rates: string }[])[0].rates),
    },
  }
})

const insert = (db: D1Database, table: string, row: SqlRow) => {
  const columns = Object.keys(row)
  return db.prepare(`INSERT INTO ${table} (${columns}) VALUES (${columns.map(() => '?')})`).bind(...Object.values(row))
}

export async function saveSalary(db: D1Database, input: unknown) {
  const { jobs } = (await salaries.read(db)).wire
  const { job: key, region, years, amount } = (input ?? {}) as Partial<NewSalary>
  const job = jobs.find((entry) => entry.key === key)
  const inside = Number(amount) >= LEAST_PAY && Number(amount) <= MOST_PAY && Number(years) <= MOST_YEARS
  const checked = submissionSchema.safeParse({ job_title: job?.label, field: job?.field, region, years_experience: years, amount })
  if (!job || !inside || !checked.success) return new Response(null, { status: 400 })
  const { salary } = toSql({ ...fromSubmission(checked.data), job_key: job.key, job_title_en: job.english })
  await insert(db, 'salaries', salary).run()
  added.forget()
  return new Response(null, { status: 201 })
}
