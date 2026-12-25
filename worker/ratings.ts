import { z } from 'zod'
import { BEST } from '@/data/rating'
import type { Score } from '@/live/protocol'

const score = z.number().int().min(1).max(BEST)
const ratingSchema = z.object({ data: score, app: score })

export async function readScore(db: D1Database) {
  const votes = await db.prepare('SELECT count(*) AS votes, avg(data_score) AS data, avg(app_score) AS app FROM ratings').first<Score>()
  return votes?.votes ? votes : null
}

export async function saveRating(env: Env, input: unknown) {
  const { success, data: rating } = ratingSchema.safeParse(input)
  if (!success) return new Response(null, { status: 400 })
  await env.DB.prepare('INSERT INTO ratings (data_score, app_score) VALUES (?, ?)').bind(rating.data, rating.app).run()
  await env.ROOM.getByName('everyone').fetch('https://room/rated')
  return new Response(null, { status: 201 })
}
