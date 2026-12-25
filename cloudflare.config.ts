import { bindings, defineConfig, exports } from 'cf/config'

export default defineConfig({
  accountId: 'your-cloudflare-account-id',
  worker: {
    name: 'bag',
    compatibilityDate: '2026-12-01',
    entrypoint: 'worker/index.ts',
    domains: ['pay.example.com'],
    assets: { runWorkerFirst: ['/', '/job/*', '/work/*', '/sv', '/sv/*', '/en', '/en/*', '/og/*', '/api/*'] },
    env: {
      ASSETS: bindings.assets(),
      DB: bindings.d1({ name: 'bag', id: 'your-d1-database-id' }),
      ROOM: bindings.durableObject({ worker: 'bag', exportName: 'Room' }),
      ADD_LIMIT: bindings.rateLimit({ namespace: '5199', simple: { limit: 4, period: 60 } }),
    },
    exports: { Room: exports.durableObject({ storage: 'sqlite' }) },
  },
})
