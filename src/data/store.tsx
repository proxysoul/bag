import { createContext, use, useEffect, useState, type ReactNode } from 'react'
import { kronor } from '@/lib/format'
import { taxOf } from '@/lib/tax'
import { joinPath } from '@/strings'
import { useLanguage } from '@/strings/language'
import { byBand, byYear, ENOUGH, ENOUGH_FOR_YEAR, inYear, summarize, yearsIn, type Summary } from './stats'
import { catalogOf, filtersOf, officialOf, pathOf, topicOf } from './catalog'
import { matchOf, pick, type Match } from './search'
import type { Catalog, Filters, Job, NewSalary, Official, Salary, Wire } from './types'

export type Period = 'month' | 'year'
export type Tax = 'before' | 'after'
export type JobRow = { place: number; job: Job; summary: Summary; official: Official | null }
export type Sent = 'saved' | 'busy' | 'failed'

const TOO_MANY = 429

const MONTHS = 12

function newSalary(catalog: Catalog, entry: NewSalary): Salary {
  const date = new Date().toISOString().slice(0, 7)
  return {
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
}

function rowsOf(catalog: Catalog, salaries: Salary[], filters: Filters, match: Match): JobRow[] {
  const people = Map.groupBy(salaries, (salary) => salary.job)
  const official = new Map<number | null, Official>()
  if (!filters.region && !filters.band)
    for (const entry of catalog.official) {
      const known = official.get(entry.job)
      if (filters.year ? entry.year === filters.year : !known || known.year < entry.year) official.set(entry.job, entry)
    }
  return catalog.jobs
    .flatMap((job, place) => {
      const own = people.get(place) ?? []
      const beside = official.get(place) ?? null
      return own.length || (beside && match.near(place)) ? [{ place, job, summary: summarize(own), official: beside }] : []
    })
    .sort((a, b) => match.rank(a.place) - match.rank(b.place) || b.summary.count - a.summary.count || a.job.label.localeCompare(b.job.label, 'sv'))
}

function useStore(wire: Wire, path: string) {
  const { text, prefix } = useLanguage()
  const base = catalogOf(wire, text)
  const [added, setAdded] = useState<Salary[]>([])
  const catalog: Catalog = { ...base, salaries: [...base.salaries, ...added] }
  const [typed, setTyped] = useState(() => filtersOf(topicOf(path, catalog), catalog))
  const filters: Filters = typed.job ? { ...typed, query: catalog.jobs.find((job) => job.key === typed.job)?.label ?? '' } : typed
  const [yours, setYours] = useState<number | null>(null)
  const [period, setPeriod] = useState<Period>('month')
  const [tax, setTax] = useState<Tax>('before')
  const [newest, setNewest] = useState<number | null>(null)

  const inPeriod = (month: number) => (period === 'year' ? month * MONTHS : month)
  const convert = (month: number) => inPeriod(tax === 'after' ? month - taxOf(month) : month)

  const everyone = inYear(catalog.salaries, filters.year)
  const match = matchOf(catalog, filters)
  const found = pick(catalog, filters, match.closest)
  const salaries = inYear(found, filters.year)
  const years = yearsIn(catalog.salaries)

  const change = (next: Partial<Filters>) => setTyped((now) => ({ ...now, ...next }))

  const index = rowsOf(catalog, inYear(pick(catalog, filters, match.near), filters.year), filters, match)
  const closest = index.filter((row) => match.closest(row.place) || salaries.some((salary) => salary.job === row.place))
  const only = closest.length === 1 || (closest.length && !salaries.length) ? closest[0].job : null
  const address = pathOf(only ? { job: only.key } : filters.field && !filters.query ? { field: filters.field } : null)
  const field = catalog.fields.find((entry) => entry.key === (only?.field ?? filters.field))
  const nearby = everyone.filter((salary) => catalog.jobs[salary.job].field === field?.key)
  const searched = Boolean(filters.query || filters.field || filters.region || filters.band)
  const official = filters.region || filters.band || (searched && !only) ? [] : officialOf(catalog, only?.key ?? null)
  const label = only?.label ?? (filters.query.trim() || field?.label || (searched ? text.selection : text.everyone))
  const answer = {
    label,
    other: only?.other ?? null,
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
    perYear: byYear(found, years).filter((group) => group.count >= ENOUGH_FOR_YEAR),
  }

  const href = joinPath(prefix, address)
  const pay = answer.summary.count ? answer.summary.middle : answer.officialNow?.middle
  const title = address !== '/' && pay ? text.pageTitle(label, kronor(pay)) : text.title

  useEffect(() => {
    history.replaceState(null, '', href)
    document.title = title
  }, [href, title])

  async function add(entry: NewSalary): Promise<Sent> {
    const response = await fetch('/api/salaries', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(entry),
    }).catch(() => null)
    if (!response?.ok) return response?.status === TOO_MANY ? 'busy' : 'failed'
    setNewest(catalog.salaries.length)
    setAdded((now) => [...now, newSalary(catalog, entry)])
    setTyped(filtersOf({ job: entry.job }, catalog))
    setYours(entry.amount)
    return 'saved'
  }

  return {
    catalog,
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

export function SalaryProvider({ wire, path, children }: { wire: Wire; path: string; children: ReactNode }) {
  return <Store value={useStore(wire, path)}>{children}</Store>
}

export function useSalaries() {
  const store = use(Store)
  if (!store) throw new Error('useSalaries needs SalaryProvider')
  return store
}
