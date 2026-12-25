import type { Strings } from '@/strings'
import { type AddedRow, ALL_JOBS, type Catalog, type Choice, type Filters, type Salary, type Wire } from './types'

const EVERYTHING: Filters = { query: '', job: null, field: null, region: null, band: null, year: null }

const named = (choices: Choice[], names: Record<string, string | undefined>) => choices.map(({ key, label }) => ({ key, label: names[key] ?? label }))

export const catalogOf = ({ rows, official, jobs, fields, regions, source, rates, stars }: Omit<Wire, 'added' | 'home'>, text: Strings): Catalog => ({
  source,
  rates,
  stars,
  jobs: jobs.map(({ english, label, ...job }) =>
    text.code === 'en' && english && english !== label ? { ...job, label: english, other: label } : { ...job, label, other: null },
  ),
  fields: named(fields, text.fields),
  regions: named(regions, text.regions),
  official: official.map(([job, year, p10, lower, middle, upper, p90]) => ({
    job: job === ALL_JOBS ? null : job,
    year,
    lower,
    middle,
    upper,
    line: [p10, lower, middle, upper, p90].filter((value) => value !== null),
  })),
  salaries: rows.map(([person, job, region, years, amount, date, latest], id) => ({
    id,
    person,
    job,
    region,
    years,
    amount,
    date,
    year: Number(date.slice(0, 4)),
    latest: latest === 1,
  })),
})

export function withAdded(catalog: Catalog, rows: AddedRow[]): Catalog {
  const jobs = new Map(catalog.jobs.map(({ key }, place) => [key, place]))
  const regions = new Map(catalog.regions.map(({ key }, place) => [key, place]))
  const first = catalog.salaries.length
  const added = rows.flatMap(([key, region, years, amount, date], place): Salary[] => {
    const job = jobs.get(key)
    if (job === undefined) return []
    const id = first + place
    return [{ id, person: id, job, region: regions.get(region ?? '') ?? -1, years, amount, date, year: Number(date.slice(0, 4)), latest: true }]
  })
  return { ...catalog, salaries: [...catalog.salaries, ...added] }
}

export type Topic = { job: string } | { field: string } | null

export const pathOf = (topic: Topic) => (!topic ? '/' : 'job' in topic ? `/job/${topic.job}` : `/work/${topic.field}`)

export function topicOf(path: string, catalog: Catalog): Topic {
  const [, kind, key] = path.split('/')
  if (kind === 'job' && catalog.jobs.some((job) => job.key === key)) return { job: key }
  if (kind === 'work' && catalog.fields.some((field) => field.key === key)) return { field: key }
  return null
}

const labelOf = (topic: Topic, { jobs, fields }: Catalog) => {
  if (!topic) return ''
  const list = 'job' in topic ? jobs : fields
  const key = 'job' in topic ? topic.job : topic.field
  return list.find((entry) => entry.key === key)?.label ?? ''
}

export function filtersOf(topic: Topic, catalog: Catalog): Filters {
  if (!topic) return EVERYTHING
  if ('field' in topic) return { ...EVERYTHING, field: topic.field }
  return { ...EVERYTHING, job: topic.job, query: labelOf(topic, catalog) }
}

export function officialOf(catalog: Catalog, job: string | null) {
  const place = job === null ? null : catalog.jobs.findIndex((entry) => entry.key === job)
  return catalog.official.filter((entry) => entry.job === place).toSorted((a, b) => a.year - b.year)
}
