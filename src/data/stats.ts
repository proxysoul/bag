import type { Band, Catalog, Filters, Salary } from './types'

export const BANDS: { key: Band; from: number }[] = [
  { key: 'b0', from: 0 },
  { key: 'b3', from: 3 },
  { key: 'b6', from: 6 },
  { key: 'b11', from: 11 },
  { key: 'b21', from: 21 },
]

export const ENOUGH = 5
export const ENOUGH_FOR_YEAR = 10

export const bandOf = (years: number | null) =>
  years === null ? undefined : BANDS.findLast((band) => years >= band.from)

export type Summary = {
  count: number
  low: number
  lower: number
  middle: number
  upper: number
  high: number
}

export type Group = Summary & { key: string; label: string; salaries: Salary[] }

const at = (sorted: number[], share: number) => {
  const place = (sorted.length - 1) * share
  const under = Math.floor(place)
  const over = Math.ceil(place)
  return sorted[under] + (sorted[over] - sorted[under]) * (place - under)
}

export function summarize(salaries: Salary[]): Summary {
  if (!salaries.length) return { count: 0, low: 0, lower: 0, middle: 0, upper: 0, high: 0 }
  const sorted = salaries.map((salary) => salary.amount).sort((a, b) => a - b)
  return {
    count: sorted.length,
    low: at(sorted, 0.03),
    lower: at(sorted, 0.25),
    middle: at(sorted, 0.5),
    upper: at(sorted, 0.75),
    high: at(sorted, 0.97),
  }
}

export function shareBelow(salaries: Salary[], amount: number) {
  if (!salaries.length) return 0
  const below = salaries.reduce((sum, salary) => sum + (salary.amount < amount ? 1 : salary.amount === amount ? 0.5 : 0), 0)
  return Math.round((below / salaries.length) * 100)
}

export const plain = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

export function matcher(catalog: Catalog, filters: Filters) {
  const words = plain(filters.query).split(/\s+/).filter(Boolean)
  const fields = new Map(catalog.fields.map((field) => [field.key, field.label]))
  return (place: number, region = '') => {
    const job = catalog.jobs[place]
    if (filters.field && job.field !== filters.field) return false
    if (filters.job) return job.key === filters.job
    const name = plain(`${job.label} ${fields.get(job.field)} ${region}`)
    return words.every((word) => name.includes(word))
  }
}

export function pick(catalog: Catalog, filters: Filters) {
  const named = matcher(catalog, filters)
  return catalog.salaries.filter((salary) => {
    const region = catalog.regions[salary.region]
    if (filters.region && region?.key !== filters.region) return false
    if (filters.band && bandOf(salary.years)?.key !== filters.band) return false
    return named(salary.job, region?.label)
  })
}

export const inYear = (salaries: Salary[], year: number | null) =>
  salaries.filter((salary) => (year ? salary.year === year : salary.latest))

const group = (key: string, label: string, salaries: Salary[]): Group => ({ key, label, salaries, ...summarize(salaries) })

export const byBand = (salaries: Salary[], labels: Record<Band, string>) =>
  BANDS.map((band) => group(band.key, labels[band.key], salaries.filter((salary) => bandOf(salary.years) === band)))

export const yearsIn = (salaries: Salary[]) => [...new Set(salaries.map((salary) => salary.year))].sort((a, b) => a - b)

export const byYear = (salaries: Salary[], years: number[]) =>
  years.map((year) => group(String(year), String(year), inYear(salaries, year)))

const LINE = 10

export function lineUp(salaries: Salary[]) {
  const sorted = salaries.map((salary) => salary.amount).sort((a, b) => a - b)
  if (sorted.length <= LINE) return sorted
  return Array.from({ length: LINE }, (_, place) => at(sorted, (place + 0.5) / LINE))
}
