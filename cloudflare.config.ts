import { existsSync, readFileSync } from 'node:fs'
import { bindings, defineConfig, exports, triggers } from 'cf/config'
import { z } from 'zod'

const LOCAL_DATABASE = '00000000-0000-4000-8000-000000000001'
const FILE = 'site.json'

const site = z.object({ accountId: z.string().optional(), databaseId: z.string().default(LOCAL_DATABASE), hostname: z.string().optional() }).parse(
  existsSync(FILE)
    ? JSON.parse(readFileSync(FILE, 'utf8'))
    : {
        accountId: process.env.CLOUDFLARE_ACCOUNT_ID || undefined,
        databaseId: process.env.SITE_DATABASE_ID || undefined,
        hostname: process.env.SITE_HOSTNAME || undefined,
      },
)

export default defineConfig({
  ...(site.accountId ? { accountId: site.accountId } : {}),
  worker: {
    name: 'bag',
    compatibilityDate: '2026-12-01',
    entrypoint: 'worker/index.ts',
    domains: site.hostname ? [site.hostname] : [],
    assets: { runWorkerFirst: ['/', '/job/*', '/work/*', '/sv', '/sv/*', '/en', '/en/*', '/og/*', '/api/*', '/llms.txt'] },
    env: {
      ASSETS: bindings.assets(),
      DB: bindings.d1({ name: 'bag', id: site.databaseId }),
      ROOM: bindings.durableObject({ worker: 'bag', exportName: 'Room' }),
      ADD_LIMIT: bindings.rateLimit({ namespace: '5199', simple: { limit: 4, period: 60 } }),
    },
    triggers: [triggers.scheduled({ schedule: '23 */6 * * *' })],
    exports: { Room: exports.durableObject({ storage: 'sqlite' }) },
  },
})
