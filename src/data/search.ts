import { bandOf } from './stats'
import type { Catalog, Filters, Job, Salary } from './types'
import words from './words.json'

const EXACT = 1
const STARTS = 2
const PREFIXES = 3
const INSIDE = 4
const SAME = 5
const HELD = 5.25
const CLOSE = 5.5
const NONE = 99
const WHOLE = 4

type Entry = { names: string[]; tokens: string[] }

const entries = new WeakMap<Job[], Entry[]>()

export const plain = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

const tokensOf = (value: string) => plain(value).split(' ').filter(Boolean)

function entriesOf({ jobs, fields }: Catalog) {
  const known = entries.get(jobs)
  if (known) return known
  const kinds = new Map(fields.map((field) => [field.key, tokensOf(field.label)]))
  const made = jobs.map((job): Entry => {
    const names = [job.label, job.english ?? '', ...((words as Record<string, string[]>)[job.key] ?? [])].map(plain).filter(Boolean)
    return { names, tokens: [...new Set([...names.flatMap((name) => name.split(' ')), ...(kinds.get(job.field) ?? [])])] }
  })
  entries.set(jobs, made)
  return made
}

const slipsFor = (length: number) => (length < 4 ? 0 : length < 7 ? 1 : 2)

function distance(from: string, to: string) {
  let row = Array.from({ length: to.length + 1 }, (_, place) => place)
  for (let i = 1; i <= from.length; i++) {
    const next = [i]
    for (let j = 1; j <= to.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (from[i - 1] === to[j - 1] ? 0 : 1))
    row = next
  }
  return row[to.length]
}

function isClose(word: string, token: string) {
  const slips = slipsFor(word.length)
  if (!slips || token.length < word.length - slips) return token.startsWith(word)
  const parts = new Set([token, token.slice(0, word.length), token.slice(0, word.length + 1), token.slice(-word.length), token.slice(-word.length - 1)])
  return [...parts].some((part) => Math.abs(part.length - word.length) <= slips && distance(word, part) <= slips)
}

type Measure = (place: number, region: string) => number

export type Rank = (place: number, region?: string) => number

export function rankOf(catalog: Catalog, typed: string): { rank: Rank; best: number; near: number } {
  const query = plain(typed)
  const asked = query.split(' ').filter(Boolean)
  if (!asked.length) return { rank: () => EXACT, best: EXACT, near: EXACT }
  const all = entriesOf(catalog)
  const pairs = new Set<string>(catalog.jobs.map((_, place) => `${place}|`))
  for (const salary of catalog.salaries) pairs.add(`${salary.job}|${catalog.regions[salary.region]?.label ?? ''}`)

  const strict: Measure = (place, region) => {
    const { names, tokens } = all[place]
    if (names.includes(query)) return EXACT
    if (names.some((name) => name.startsWith(query) || name.includes(` ${query}`))) return STARTS
    const known = region ? [...tokens, ...tokensOf(region)] : tokens
    if (asked.every((word) => known.some((token) => token.startsWith(word)))) return PREFIXES
    return asked.every((word) => known.some((token) => token.includes(word))) ? INSIDE : NONE
  }
  const slips = slipsFor(query.length)
  const loose: Measure = (place, region) => {
    const { names } = all[place]
    if (names.some((name) => Math.abs(name.length - query.length) <= slips && distance(query, name) <= slips)) return SAME
    const held = Math.max(0, ...names.filter((name) => name.length >= WHOLE && ` ${query} `.includes(` ${name} `)).map((name) => name.length))
    if (held) return HELD - held / 1_000
    const known = region ? [...all[place].tokens, ...tokensOf(region)] : all[place].tokens
    const missed = asked.filter((word) => !known.some((token) => isClose(word, token))).length
    return missed < asked.length ? CLOSE + missed : NONE
  }

  const measure = (by: Measure) => {
    const ranks = new Map<string, number>()
    for (const pair of pairs) {
      const [place, region] = pair.split('|')
      ranks.set(pair, by(Number(place), region))
    }
    return { ranks, best: Math.min(...ranks.values()) }
  }

  const sure = measure(strict)
  const { ranks, best } = sure.best < NONE ? sure : measure(loose)
  return {
    rank: (place, region = '') => ranks.get(`${place}|${region}`) ?? NONE,
    best,
    near: best === NONE ? 0 : best <= INSIDE ? INSIDE : Math.max(CLOSE, best),
  }
}

export type Match = { closest: (place: number, region?: string) => boolean; near: (place: number, region?: string) => boolean; rank: Rank }

export function matchOf(catalog: Catalog, filters: Filters): Match {
  const { rank, best, near } = rankOf(catalog, filters.job ? '' : filters.query)
  const allowed = (place: number) => {
    const job = catalog.jobs[place]
    if (filters.job && job.key !== filters.job) return false
    return !filters.field || job.field === filters.field
  }
  return {
    rank,
    closest: (place, region) => best < NONE && allowed(place) && rank(place, region) === best,
    near: (place, region) => allowed(place) && rank(place, region) <= near,
  }
}

export const pick = (catalog: Catalog, filters: Filters, matches: Match['near']): Salary[] =>
  catalog.salaries.filter((salary) => {
    const region = catalog.regions[salary.region]
    if (filters.region && region?.key !== filters.region) return false
    if (filters.band && bandOf(salary.years)?.key !== filters.band) return false
    return matches(salary.job, region?.label)
  })
