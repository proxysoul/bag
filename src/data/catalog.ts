import { inYear, pick, summarize } from './stats'
import type { Catalog, Filters, Wire } from './types'

export const EVERYTHING: Filters = { query: '', job: null, field: null, region: null, band: null, year: null }

export const catalogOf = ({ rows, ...rest }: Wire): Catalog => ({
  ...rest,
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

export function overviewOf(topic: Topic, catalog: Catalog) {
  const salaries = inYear(pick(catalog, filtersOf(topic, catalog)), null)
  const official = topic && 'field' in topic ? null : (officialOf(catalog, topic && topic.job).at(-1) ?? null)
  return { label: labelOf(topic, catalog), salaries, summary: summarize(salaries), official }
}
