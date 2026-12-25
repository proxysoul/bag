import { addedRows } from './added'
import { card } from './card'
import { isTooMany } from './limit'
import { llms } from './llms'
import { page } from './page'
import { saveRating } from './ratings'
import { saveSalary } from './salaries'

export { Room } from './room'

const TOO_MANY = 429

export default {
  async fetch(request, env, context) {
    const { pathname, origin } = new URL(request.url)
    const route = `${request.method} ${pathname}`
    if (route === 'POST /api/salaries') {
      if (await isTooMany(request, env.ADD_LIMIT, 'salary')) return new Response(null, { status: TOO_MANY })
      return saveSalary(env.DB, await request.json().catch(() => null))
    }
    if (route === 'GET /api/added') return addedRows(request, env.DB)
    if (route === 'POST /api/ratings') {
      if (await isTooMany(request, env.ADD_LIMIT, 'rating')) return new Response(null, { status: TOO_MANY })
      return saveRating(env, await request.json().catch(() => null))
    }
    if (route === 'GET /api/live' && request.headers.get('upgrade') === 'websocket') return env.ROOM.getByName('everyone').fetch(request)
    if (pathname.startsWith('/api/')) return new Response(null, { status: 404 })
    if (pathname === '/llms.txt') return llms(origin)
    if (pathname.startsWith('/og/')) return card(request, env, context)
    if (/^(\/(sv|en))?(\/|\/(job|work)\/[^/]+)?$/.test(pathname)) return page(request, env)
    return new Response(null, { status: 404 })
  },
} satisfies ExportedHandler<Env>
