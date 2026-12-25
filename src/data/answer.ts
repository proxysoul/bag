import { taxOf } from '@/lib/tax'
import type { Strings } from '@/strings'
import type { Period, Tax } from './address'
import { officialOf } from './catalog'
import { type Match, matchOf, pick } from './search'
import { byBand, byYear, ENOUGH, ENOUGH_FOR_YEAR, inYear, lineUp, type Summary, summarize, yearsIn } from './stats'
import type { Catalog, Currency, Filters, Job, Official, Rates, Salary } from './types'

const MONTHS = 12

export type JobRow = { place: number; job: Job; summary: Summary; official: Official | null }

export const rateOf = (rates: Rates, currency: Currency) => (currency === 'kr' ? 1 : rates[currency])

export const converter = (period: Period, tax: Tax, rate: number) => {
  const inPeriod = (month: number) => (period === 'year' ? month * MONTHS : month) * rate
  return { inPeriod, convert: (month: number) => inPeriod(tax === 'after' ? month - taxOf(month) : month) }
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

export function answerOf(catalog: Catalog, filters: Filters, text: Strings) {
  const everyone = inYear(catalog.salaries, filters.year)
  const match = matchOf(catalog, filters)
  const found = pick(catalog, filters, match.closest)
  const salaries = inYear(found, filters.year)
  const index = rowsOf(catalog, inYear(pick(catalog, filters, match.near), filters.year), filters, match)
  const closest = index.filter((row) => match.closest(row.place) || salaries.some((salary) => salary.job === row.place))
  const only = closest.length === 1 || (closest.length && !salaries.length) ? closest[0].job : null
  const field = catalog.fields.find((entry) => entry.key === (only?.field ?? filters.field))
  const nearby = everyone.filter((salary) => catalog.jobs[salary.job].field === field?.key)
  const searched = Boolean(filters.query || filters.field || filters.region || filters.band)
  const official = filters.region || filters.band || (searched && !only) ? [] : officialOf(catalog, only?.key ?? null)
  const officialNow = (filters.year ? official.find((entry) => entry.year === filters.year) : official.at(-1)) ?? null
  const label = only?.label ?? (filters.query.trim() || field?.label || (searched ? text.selection : text.everyone))
  const summary = summarize(salaries)
  const written = summary.count > 0
  const place = catalog.regions.find((region) => region.key === filters.region)?.label ?? null

  return {
    index,
    only,
    searched,
    label,
    place,
    other: only?.other ?? null,
    written,
    pay: written ? summary.middle : (officialNow?.middle ?? 0),
    lower: written ? summary.lower : (officialNow?.lower ?? null),
    upper: written ? summary.upper : (officialNow?.upper ?? null),
    line: written ? lineUp(salaries) : (officialNow?.line ?? []),
    official,
    officialNow,
    summary,
    salaries,
    crowd:
      salaries.length >= ENOUGH
        ? { label, salaries }
        : nearby.length >= ENOUGH && field
          ? { label: field.label, salaries: nearby }
          : { label: text.everyone, salaries: everyone },
    bands: byBand(salaries, text.band).filter((group) => group.count),
    perYear: byYear(found, yearsIn(catalog.salaries)).filter((group) => group.count >= ENOUGH_FOR_YEAR),
  }
}

export type Spot = { key: string; pay: number; mine: boolean; middle: boolean; note: 'lowest' | 'middle' | 'highest' | null }

export function spotsOf(line: number[], mine: number | null): Spot[] {
  const centre = (line.length - 1) / 2
  const noteOf = (place: number) => {
    if (line.length < 2) return null
    if (place === 0) return 'lowest'
    if (place === line.length - 1) return 'highest'
    return place === Math.floor(centre) ? 'middle' : null
  }
  const spots = line.map((pay, place): Spot => ({ key: String(place), pay, mine: false, middle: Math.abs(place - centre) < 1, note: noteOf(place) }))
  if (mine === null || !line.length) return spots
  return spots.toSpliced(line.filter((pay) => pay < mine).length, 0, { key: 'mine', pay: mine, mine: true, middle: false, note: null })
}
