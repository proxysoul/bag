import type { OfficialGroup } from '@db/schema'
import { taxOf } from '@/lib/tax'
import type { Strings } from '@/strings'
import type { Period, Tax } from './address'
import { areaOf } from './areas'
import { officialYears } from './catalog'
import { type Match, matchOf, pick } from './search'
import { byBand, byYear, ENOUGH, ENOUGH_FOR_YEAR, inYear, lineUp, type Rank, rankAmong, type Summary, shareBelow, summarize, yearsIn } from './stats'
import { ALL_JOBS, type Catalog, type Currency, type Filters, type Job, type Official, type Rates, type Salary } from './types'

const MONTHS = 12

export type JobRow = { place: number; job: Job; summary: Summary; official: Official | null; employees: number }

export const rateOf = (rates: Rates, currency: Currency) => rates[currency] ?? 1

export const converter = (period: Period, tax: Tax, rate: number) => {
  const inPeriod = (month: number) => (period === 'year' ? month * MONTHS : month) * rate
  return { inPeriod, convert: (month: number) => inPeriod(tax === 'after' ? month - taxOf(month) : month) }
}

function rowsOf(catalog: Catalog, salaries: Salary[], filters: Filters, match: Match): JobRow[] {
  const people = Map.groupBy(salaries, (salary) => salary.job)
  const besideOf = (job: Job) => {
    if (filters.region || filters.band || job.group === null) return null
    return yearOf(catalog.groups[job.group].years, filters.year)
  }
  return catalog.jobs
    .flatMap((job, place): JobRow[] => {
      const own = people.get(place) ?? []
      const official = besideOf(job)
      const employees = (official && job.group !== null && catalog.groups[job.group].employees) || 0
      return own.length || (official && match.near(place)) ? [{ place, job, summary: summarize(own), official, employees }] : []
    })
    .sort(
      (a, b) =>
        match.rank(a.place) - match.rank(b.place) ||
        b.employees - a.employees ||
        b.summary.count - a.summary.count ||
        a.job.label.localeCompare(b.job.label, 'sv'),
    )
}

const yearOf = (years: Official[], year: number | null) => (year ? years.find((entry) => entry.year === year) : years.at(-1)) ?? null

function areaPay(detail: OfficialGroup | null, region: string, year: number | null): Official | null {
  const area = areaOf(region)
  const latest = detail?.years.at(-1)?.[0]
  const middle = area && detail?.detail.region[area]
  if (!middle || !latest || (year && year !== latest)) return null
  return { year: latest, middle, lower: null, upper: null, points: [] }
}

export type DetailOf = (code: string) => OfficialGroup | null

export function answerOf(catalog: Catalog, filters: Filters, text: Strings, detailOf: DetailOf) {
  const everyone = inYear(catalog.salaries, filters.year)
  const match = matchOf(catalog, filters)
  const found = pick(catalog, filters, match.closest)
  const salaries = inYear(found, filters.year)
  const index = rowsOf(catalog, inYear(pick(catalog, filters, match.near), filters.year), filters, match)
  const closest = index.filter((row) => match.closest(row.place) || salaries.some((salary) => salary.job === row.place))
  const only = closest.length === 1 || (closest.length && !salaries.length) ? closest[0].job : (catalog.jobs.find((job) => job.key === filters.job) ?? null)
  const field = catalog.fields.find((entry) => entry.key === (only?.field ?? filters.field))
  const nearby = everyone.filter((salary) => catalog.jobs[salary.job].field === field?.key)
  const narrowed = Boolean(filters.query || filters.field)
  const searched = Boolean(narrowed || filters.region || filters.band)

  const everyJob = catalog.groups.find((group) => group.code === ALL_JOBS) ?? null
  const groupOfJob = only ? (only.group === null ? null : catalog.groups[only.group]) : narrowed ? null : everyJob
  const group = filters.band ? null : groupOfJob
  const detail = group && detailOf(group.code)
  const national = group && yearOf(group.years, filters.year)
  const official = group && filters.region ? areaPay(detail, filters.region, filters.year) : national

  const label = only?.label ?? (filters.query.trim() || field?.label || (searched ? text.selection : text.everyone))
  const summary = summarize(salaries)
  const place = catalog.regions.find((region) => region.key === filters.region)?.label ?? null
  const crowd =
    salaries.length >= ENOUGH
      ? { label, salaries }
      : nearby.length >= ENOUGH && field
        ? { label: field.label, salaries: nearby }
        : { label: text.everyone, salaries: everyone }
  const points = filters.region && salaries.length >= ENOUGH ? [] : (national?.points ?? [])
  const fromScb = points.length > 1
  const groupName = detail && (text.code === 'sv' ? detail.name : detail.name_en)
  const history = detail ? officialYears(detail.years) : (group?.years ?? [])

  return {
    index,
    only,
    searched,
    label,
    place,
    other: only?.other ?? null,
    group: group && {
      code: group.code,
      employees: filters.region ? null : group.employees,
      name: groupName === label ? null : groupName,
    },
    area: official && areaOf(filters.region),
    official,
    history: filters.region ? [] : history,
    pay: official?.middle ?? summary.middle,
    lower: official ? official.lower : summary.count ? summary.lower : null,
    upper: official ? official.upper : summary.count ? summary.upper : null,
    line: fromScb ? points.map(([, pay]) => pay) : lineUp(salaries),
    fromScb,
    centre: fromScb ? points.findIndex(([share]) => share === 50) : undefined,
    rankOf: (amount: number): Rank => (fromScb ? rankAmong(points, amount) : { kind: 'exact', share: shareBelow(crowd.salaries, amount) }),
    crowd: fromScb ? label : crowd.label,
    summary,
    salaries,
    bands: byBand(salaries, text.band).filter((group) => group.count),
    perYear: byYear(found, yearsIn(catalog.salaries)).filter((group) => group.count >= ENOUGH_FOR_YEAR),
  }
}

export type Spot = { key: string; pay: number; mine: boolean; middle: boolean; note: 'lowest' | 'middle' | 'highest' | null }

export function spotsOf(line: number[], mine: number | null, centre = (line.length - 1) / 2): Spot[] {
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
