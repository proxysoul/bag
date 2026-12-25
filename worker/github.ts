import { z } from 'zod'
import { REPO } from '@/data/repo'

const HIDDEN = 404
const repoSchema = z.object({ stargazers_count: z.number().int().min(0) })

export async function refreshStars(db: D1Database) {
  const response = await fetch(`https://api.github.com/repos/${REPO}`, { headers: { accept: 'application/vnd.github+json', 'user-agent': 'bag' } })
  if (!response.ok && response.status !== HIDDEN) return
  const stars = response.ok ? repoSchema.parse(await response.json()).stargazers_count : null
  await db.prepare('UPDATE github SET stars = ?').bind(stars).run()
}
