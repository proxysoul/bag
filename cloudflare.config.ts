import { bindings, defineConfig, exports } from 'cf/config'

export default defineConfig({
  accountId: 'your-cloudflare-account-id',
  worker: {
    name: 'bag',
    compatibilityDate: '2026-12-01',
    entrypoint: 'worker/index.ts',
    domains: ['pay.example.com'],
    assets: { notFoundHandling: 'single-page-application', runWorkerFirst: ['/', '/job/*', '/work/*', '/og/*', '/api/*'] },
    env: {
      ASSETS: bindings.assets(),
      DB: bindings.d1({ name: 'bag', id: '00000000-0000-4000-8000-000000000001' }),
      ROOM: bindings.durableObject({ worker: 'bag', exportName: 'Room' }),
      ADD_LIMIT: bindings.rateLimit({ namespace: '5199', simple: { limit: 4, period: 60 } }),
    },
    exports: { Room: exports.durableObject({ storage: 'sqlite' }) },
  },
})
