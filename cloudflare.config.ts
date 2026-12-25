import { bindings, defineConfig, exports } from 'cf/config'

export default defineConfig({
  accountId: 'your-cloudflare-account-id',
  worker: {
    name: 'bag',
    compatibilityDate: '2026-12-01',
    entrypoint: 'worker/index.ts',
    assets: { notFoundHandling: 'single-page-application', runWorkerFirst: ['/api/*'] },
    env: {
      DB: bindings.d1({ name: 'bag', id: '00000000-0000-4000-8000-000000000001' }),
      ROOM: bindings.durableObject({ worker: 'bag', exportName: 'Room' }),
    },
    exports: { Room: exports.durableObject({ storage: 'sqlite' }) },
  },
})
