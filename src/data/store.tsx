import { createContext, use, useState, type ReactNode } from 'react'
import { jobKey } from '@db/rows'
import { taxOf } from '@/lib/tax'
import { text } from '@/strings'
import { byBand, byYear, ENOUGH, inYear, pick, summarize, yearsIn, type Summary } from './stats'
import type { Catalog, Filters, Job, NewSalary, Salary, Wire } from './types'

const EVERYTHING: Filters = { query: '', job: null, field: null, region: null, band: null, year: null }

export type Period = 'month' | 'year'
export type Tax = 'before' | 'after'
export type JobRow = { job: Job; salaries: Salary[]; summary: Summary }

const MONTHS = 12

const loading: Promise<Catalog> = fetch('/api/salaries')
  .then((response) => response.json() as Promise<Wire>)
  .then(({ rows, ...rest }) => ({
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
  }))

function withNew(catalog: Catalog, entry: NewSalary): Catalog {
  const key = jobKey(entry.job_title)
  const known = catalog.jobs.findIndex((job) => job.key === key)
  const jobs = known < 0 ? [...catalog.jobs, { key, label: entry.job_title, field: entry.field }] : catalog.jobs
  const date = new Date().toISOString().slice(0, 7)
  const salary: Salary = {
    id: catalog.salaries.length,
    person: catalog.salaries.length,
    job: known < 0 ? jobs.length - 1 : known,
    region: catalog.regions.findIndex((region) => region.key === entry.region),
    years: entry.years_experience,
    amount: entry.amount,
    date,
    year: Number(date.slice(0, 4)),
    latest: true,
  }
  return { ...catalog, jobs, salaries: [...catalog.salaries, salary] }
}

function rowsOf(catalog: Catalog, salaries: Salary[]): JobRow[] {
  return [...Map.groupBy(salaries, (salary) => salary.job)]
    .map(([job, own]) => ({ job: catalog.jobs[job], salaries: own, summary: summarize(own) }))
    .sort((a, b) => b.summary.count - a.summary.count || a.job.label.localeCompare(b.job.label, 'sv'))
}

function useStore() {
  const [catalog, setCatalog] = useState(use(loading))
  const [filters, setFilters] = useState(EVERYTHING)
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

  const index = rowsOf(catalog, salaries)
  const only = index.length === 1 ? index[0].job : null
  const field = catalog.fields.find((entry) => entry.key === (only?.field ?? filters.field))
  const nearby = everyone.filter((salary) => catalog.jobs[salary.job].field === field?.key)
  const searched = Boolean(filters.query || filters.field || filters.region || filters.band)
  const label = only?.label ?? (filters.query.trim() || field?.label || (searched ? text.selection : text.everyone))
  const answer = {
    label,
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

  async function add(entry: NewSalary) {
    const response = await fetch('/api/salaries', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(entry),
    }).catch(() => null)
    if (!response?.ok) return false
    setNewest(catalog.salaries.length)
    setCatalog((now) => withNew(now, entry))
    setFilters({ ...EVERYTHING, job: jobKey(entry.job_title), query: entry.job_title })
    setYours(entry.amount)
    return true
  }

  return {
    catalog,
    allJobs: rowsOf(catalog, catalog.salaries.filter((salary) => salary.latest)),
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
