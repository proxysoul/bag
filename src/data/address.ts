import { joinPath, type Language, splitPath } from '@/strings'
import { filtersOf, pathOf, topicOf } from './catalog'
import { BANDS } from './stats'
import { type Catalog, type Choice, type Currency, type Filters, type Job, LEAST_PAY, MOST_PAY } from './types'

export type Period = 'month' | 'year'
export type Tax = 'before' | 'after'
export type View = { filters: Filters; period: Period; tax: Tax; currency: Currency | null; also: Currency[]; added: boolean; pay: number | null }

export const MOST_ALSO = 2

const known = (options: Choice[], key: string | null) => options.find((option) => option.key === key)?.key ?? null

export function readAddress(href: string, catalog: Catalog, home: Currency) {
  const url = new URL(href, 'https://bag')
  const topic = topicOf(splitPath(url.pathname).path, catalog)
  const asked = url.searchParams
  const start = filtersOf(topic, catalog)
  const currency = asked.get('cur')?.toUpperCase() ?? ''
  const main = currency in catalog.rates ? currency : home
  const also = (asked.get('also') ?? '')
    .toUpperCase()
    .split('-')
    .filter((code) => code in catalog.rates && code !== main)
  const pay = Math.round(Number(asked.get('pay')))
  return {
    currency: main,
    also: [...new Set(also)].slice(0, MOST_ALSO),
    filters: {
      ...start,
      query: start.job ? start.query : (asked.get('q') ?? ''),
      field: start.field ?? known(catalog.fields, asked.get('work')),
      region: known(catalog.regions, asked.get('place')),
      band: BANDS.find((band) => String(band.from) === asked.get('years'))?.key ?? null,
      year: Number(asked.get('year')) || null,
    },
    period: (asked.get('per') === 'year' ? 'year' : 'month') as Period,
    tax: (asked.get('tax') === 'after' ? 'after' : 'before') as Tax,
    added: asked.get('added') === '1',
    pay: pay >= LEAST_PAY && pay <= MOST_PAY ? pay : null,
  }
}

export function writeAddress({ filters, period, tax, currency, also, added, pay }: View, only: Job | null, language: Language | null) {
  const topic = only ? { job: only.key } : filters.field && !filters.query ? { field: filters.field } : null
  const asked = new URLSearchParams()
  if (!only && filters.query.trim()) asked.set('q', filters.query.trim())
  if (filters.field && !(topic && 'field' in topic)) asked.set('work', filters.field)
  if (filters.region) asked.set('place', filters.region)
  if (filters.band) asked.set('years', String(BANDS.find((band) => band.key === filters.band)?.from))
  if (filters.year) asked.set('year', String(filters.year))
  if (period === 'year') asked.set('per', period)
  if (tax === 'after') asked.set('tax', tax)
  if (currency) asked.set('cur', currency.toLowerCase())
  if (also.length) asked.set('also', also.join('-').toLowerCase())
  if (added) asked.set('added', '1')
  if (pay) asked.set('pay', String(Math.round(pay)))
  const query = asked.toString()
  return joinPath(language, pathOf(topic)) + (query && `?${query}`)
}
