import { z } from 'zod'
import countries from '@/data/countries.json'
import { KRONA, type Rates } from '@/data/types'

const BANK = 'https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml'
const LIST = 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/sek.json'
const PRECISION = 6

const CODES = new Set(Object.values(countries))
const listSchema = z.object({ date: z.string(), sek: z.record(z.string(), z.number()) })

type Day = { day: string; rates: Rates }

const clean = (rates: [code: string, rate: number][]): Rates =>
  Object.fromEntries(
    rates.filter(([code, rate]) => CODES.has(code) && Number.isFinite(rate) && rate > 0).map(([code, rate]) => [code, Number(rate.toPrecision(PRECISION))]),
  )

async function get(url: string) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${url} answered ${response.status}`)
  return response
}

async function fromBank(): Promise<Day> {
  const table = await (await get(BANK)).text()
  const perEuro = new Map([...table.matchAll(/currency='([A-Z]{3})' rate='([\d.]+)'/g)].map(([, code, rate]) => [code, Number(rate)]))
  const day = table.match(/time='(\d{4}-\d{2}-\d{2})'/)?.[1]
  const krona = perEuro.get(KRONA)
  if (!day || !krona) throw new Error('No krona in the bank table')
  return { day, rates: clean([['EUR', 1 / krona], ...[...perEuro].map(([code, rate]): [string, number] => [code, rate / krona])]) }
}

async function fromList(): Promise<Day> {
  const { date, sek } = listSchema.parse(await (await get(LIST)).json())
  return { day: date, rates: clean(Object.entries(sek).map(([code, rate]) => [code.toUpperCase(), rate])) }
}

const orNothing = (error: unknown) => {
  console.error(error)
  return null
}

export async function refreshRates(db: D1Database) {
  const [bank, list] = await Promise.all([fromBank().catch(orNothing), fromList().catch(orNothing)])
  if (!bank && !list) return
  const kept = await db.prepare('SELECT rates FROM exchange').first<{ rates: string }>()
  const rates = { ...(kept && readRates(kept.rates)), ...list?.rates, ...bank?.rates, [KRONA]: 1 }
  await db
    .prepare('UPDATE exchange SET rates = ?, bank_day = coalesce(?, bank_day), list_day = coalesce(?, list_day), checked_at = ?')
    .bind(JSON.stringify(rates), bank?.day ?? null, list?.day ?? null, Date.now())
    .run()
}

export const readRates = (stored: string) => JSON.parse(stored) as Rates
