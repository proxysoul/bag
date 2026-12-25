import { waitUntil } from 'cloudflare:workers'
import type { AddedRow } from '@/data/types'
import { remember } from './remember'

const FRESH = 60

type Row = { job_key: string; region: string | null; years: number | null; amount: number; month: string }

export const added = remember(FRESH * 1_000, async (db): Promise<AddedRow[]> => {
  const { results } = await db.prepare('SELECT job_key, region, years, amount, month FROM added ORDER BY id').all<Row>()
  return results.map(({ job_key, region, years, amount, month }) => [job_key, region, years, amount, month])
})

export async function addedRows(request: Request, db: D1Database) {
  const place = new URL('/api/added', request.url)
  const known = await caches.default.match(place)
  if (known) return known
  const response = Response.json(await added.read(db), { headers: { 'cache-control': `public, max-age=${FRESH}` } })
  waitUntil(caches.default.put(place, response.clone()))
  return response
}
