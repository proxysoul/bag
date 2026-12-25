import { createContext, use, useEffect, useState, type ReactNode } from 'react'
import { taxOf } from '@/lib/tax'
import { text } from '@/strings'
import { byBand, byYear, ENOUGH, inYear, matcher, pick, summarize, yearsIn, type Summary } from './stats'
import { catalogOf, EVERYTHING, filtersOf, officialOf, pathOf, topicOf } from './catalog'
import type { Catalog, Filters, Job, NewSalary, Official, Salary, Wire } from './types'

export type Period = 'month' | 'year'
export type Tax = 'before' | 'after'
export type JobRow = { job: Job; summary: Summary; official: Official | null }
export type Sent = 'saved' | 'busy' | 'failed'

const TOO_MANY = 429

const MONTHS = 12

const loading: Promise<Catalog> = fetch('/api/salaries')
  .then((response) => response.json() as Promise<Wire>)
  .then(catalogOf)

function withNew(catalog: Catalog, entry: NewSalary): Catalog {
  const date = new Date().toISOString().slice(0, 7)
  const salary: Salary = {
    id: catalog.salaries.length,
    person: catalog.salaries.length,
    job: catalog.jobs.findIndex((job) => job.key === entry.job),
    region: catalog.regions.findIndex((region) => region.key === entry.region),
    years: entry.years,
    amount: entry.amount,
    date,
    year: Number(date.slice(0, 4)),
    latest: true,
  }
  return { ...catalog, salaries: [...catalog.salaries, salary] }
}

function rowsOf(catalog: Catalog, salaries: Salary[], filters: Filters): JobRow[] {
  const people = Map.groupBy(salaries, (salary) => salary.job)
  const official = new Map<number | null, Official>()
  if (!filters.region && !filters.band)
    for (const entry of catalog.official) {
      const known = official.get(entry.job)
      if (filters.year ? entry.year === filters.year : !known || known.year < entry.year) official.set(entry.job, entry)
    }
  const named = matcher(catalog, filters)
  return catalog.jobs
    .flatMap((job, place) => {
      const own = people.get(place) ?? []
      const beside = official.get(place) ?? null
      return own.length || (beside && named(place)) ? [{ job, summary: summarize(own), official: beside }] : []
    })
    .sort((a, b) => b.summary.count - a.summary.count || a.job.label.localeCompare(b.job.label, 'sv'))
}

function useStore() {
  const [catalog, setCatalog] = useState(use(loading))
  const [filters, setFilters] = useState(() => filtersOf(topicOf(location.pathname, catalog), catalog))
  const [yours, setYours] = useState<number | null>(null)
  const [period, setPeriod] = useState<Period>('month')
  const [tax, setTax] = useState<Tax>('before')
  const [newest, setNewest] = useState<number | null>(null)

  const inPeriod = (month: number) => (period === 'year' ? month * MONTHS : month)
  const convert = (month: number) => inPeriod(tax === 'after' ? month - taxOf(month) : month)

  const everyone = inYear(catalog.salaries, filters.year)
  const found = pick(catalog, filters)
  const salaries = inYear(found, filters.year)
  const years = yearsIn(catalog.salaries)

  const change = (next: Partial<Filters>) => setFilters((now) => ({ ...now, ...next }))

  const index = rowsOf(catalog, salaries, filters)
  const only = index.length === 1 || (index.length && !salaries.length) ? index[0].job : null
  const path = pathOf(only ? { job: only.key } : filters.field && !filters.query ? { field: filters.field } : null)
  const field = catalog.fields.find((entry) => entry.key === (only?.field ?? filters.field))
  const nearby = everyone.filter((salary) => catalog.jobs[salary.job].field === field?.key)
  const searched = Boolean(filters.query || filters.field || filters.region || filters.band)
  const official = filters.region || filters.band || (searched && !only) ? [] : officialOf(catalog, only?.key ?? null)
  const label = only?.label ?? (filters.query.trim() || field?.label || (searched ? text.selection : text.everyone))
  const answer = {
    label,
    official,
    officialNow: (filters.year ? official.find((entry) => entry.year === filters.year) : official.at(-1)) ?? null,
    summary: summarize(salaries),
    salaries,
    crowd:
      salaries.length >= ENOUGH
        ? { label, salaries }
        : nearby.length >= ENOUGH && field
          ? { label: field.label, salaries: nearby }
          : { label: text.everyone, salaries: everyone },
    bands: byBand(salaries, text.band).filter((group) => group.count),
    perYear: byYear(found, years).filter((group) => group.count),
  }

  useEffect(() => history.replaceState(null, '', path), [path])

  async function add(entry: NewSalary): Promise<Sent> {
    const response = await fetch('/api/salaries', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(entry),
    }).catch(() => null)
    if (!response?.ok) return response?.status === TOO_MANY ? 'busy' : 'failed'
    setNewest(catalog.salaries.length)
    setCatalog((now) => withNew(now, entry))
    setFilters(filtersOf({ job: entry.job }, catalog))
    setYours(entry.amount)
    return 'saved'
  }

  return {
    catalog,
    allJobs: rowsOf(catalog, catalog.salaries.filter((salary) => salary.latest), EVERYTHING),
    index,
    years,
    filters,
    change,
    salaries,
    answer,
    period,
    setPeriod,
    tax,
    setTax,
    inPeriod,
    convert,
    yours,
    setYours,
    add,
    newest,
  }
}

const Store = createContext<ReturnType<typeof useStore> | null>(null)

export function SalaryProvider({ children }: { children: ReactNode }) {
  return <Store value={useStore()}>{children}</Store>
}

export function useSalaries() {
  const store = use(Store)
  if (!store) throw new Error('useSalaries needs SalaryProvider')
  return store
}
