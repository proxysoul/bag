import { addedRows } from './added'
import { refreshStars } from './github'
import { isTooMany } from './limit'
import { llms } from './llms'
import { page } from './page'
import { refreshRates } from './rates'
import { saveRating } from './ratings'
import { salaries, saveSalary } from './salaries'

export { Room } from './room'

const OFFICIAL = '/api/official/'
const MOVED = 308
const TOO_MANY = 429

export default {
  async fetch(request, env, context) {
    const url = new URL(request.url)
    const { pathname, origin } = url
    if (url.protocol === 'http:' && url.hostname !== 'localhost') {
      url.protocol = 'https:'
      return Response.redirect(url.href, MOVED)
    }
    const route = `${request.method} ${pathname}`
    if (route === 'POST /api/salaries') {
      if (await isTooMany(request, env.ADD_LIMIT, 'salary')) return new Response(null, { status: TOO_MANY })
      return saveSalary(env.DB, await request.json().catch(() => null))
    }
    if (request.method === 'GET' && pathname.startsWith(OFFICIAL)) {
      const group = (await salaries.read(env.DB)).details.get(pathname.slice(OFFICIAL.length))
      return group ? Response.json(group, { headers: { 'cache-control': 'public, max-age=3600' } }) : new Response(null, { status: 404 })
    }
    if (route === 'GET /api/added') return addedRows(request, env.DB)
    if (route === 'POST /api/ratings') {
      if (await isTooMany(request, env.ADD_LIMIT, 'rating')) return new Response(null, { status: TOO_MANY })
      return saveRating(env, await request.json().catch(() => null))
    }
    if (route === 'GET /api/live' && request.headers.get('upgrade') === 'websocket') return env.ROOM.getByName('everyone').fetch(request)
    if (pathname.startsWith('/api/')) return new Response(null, { status: 404 })
    if (pathname === '/llms.txt') return llms(origin)
    if (pathname.startsWith('/og/')) {
      const { card } = await import('./card')
      return card(request, env, context)
    }
    if (/^(\/(sv|en))?(\/|\/(job|work)\/[^/]+)?$/.test(pathname)) return page(request, env)
    return new Response(null, { status: 404 })
  },

  async scheduled(_event, env) {
    await Promise.allSettled([refreshRates(env.DB), refreshStars(env.DB)])
  },
} satisfies ExportedHandler<Env>
