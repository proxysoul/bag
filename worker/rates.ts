import { waitUntil } from 'cloudflare:workers'
import type { Rates } from '@/data/types'

const SOURCE = 'https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml'
const FRESH = 6 * 60 * 60 * 1_000

export type StoredRates = Rates & { checked_at: number }

async function refresh(db: D1Database) {
  const response = await fetch(SOURCE)
  if (!response.ok) return
  const table = await response.text()
  const perEuro = (currency: string) => Number(table.match(new RegExp(`currency='${currency}' rate='([\\d.]+)'`))?.[1])
  const day = table.match(/time='(\d{4}-\d{2}-\d{2})'/)?.[1]
  const krona = perEuro('SEK')
  const dollar = perEuro('USD')
  if (!day || !(krona > 0) || !(dollar > 0)) return
  await db
    .prepare('UPDATE rates SET day = ?, eur = ?, usd = ?, checked_at = ?')
    .bind(day, 1 / krona, dollar / krona, Date.now())
    .run()
}

export function keepFresh(db: D1Database, { checked_at, eur, usd }: StoredRates): Rates {
  if (Date.now() - checked_at > FRESH) waitUntil(refresh(db))
  return { eur, usd }
}
