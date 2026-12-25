import { card } from './card'
import { isTooMany } from './limit'
import { page } from './page'
import { readSalaries, saveSalary } from './salaries'

export { Room } from './room'

const TOO_MANY = 429

export default {
  async fetch(request, env, context) {
    const { pathname } = new URL(request.url)
    const route = `${request.method} ${pathname}`
    if (route === 'GET /api/salaries') return Response.json(await readSalaries(env.DB))
    if (route === 'POST /api/salaries') {
      if (await isTooMany(request, env.ADD_LIMIT)) return new Response(null, { status: TOO_MANY })
      return saveSalary(env.DB, await request.json().catch(() => null))
    }
    if (route === 'GET /api/live') return env.ROOM.getByName('everyone').fetch(request)
    if (pathname.startsWith('/api/')) return new Response(null, { status: 404 })
    if (pathname.startsWith('/og/')) return card(request, env, context)
    return page(request, env)
  },
} satisfies ExportedHandler<Env>
