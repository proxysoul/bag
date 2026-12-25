import { readSalaries, saveSalary } from './salaries.ts'

export { Room } from './room.ts'

export default {
  async fetch(request, env) {
    const route = `${request.method} ${new URL(request.url).pathname}`
    if (route === 'GET /api/salaries') return Response.json(await readSalaries(env.DB))
    if (route === 'POST /api/salaries') return saveSalary(env.DB, await request.json().catch(() => null))
    if (route === 'GET /api/live') return env.ROOM.getByName('everyone').fetch(request)
    return new Response(null, { status: 404 })
  },
} satisfies ExportedHandler<Env>
