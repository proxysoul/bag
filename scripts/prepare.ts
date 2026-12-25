import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'

const LOCAL_ROWS = '.cloudflare/state/v3/d1'

if (!existsSync(LOCAL_ROWS)) for (const script of ['migrate', 'seed']) execFileSync('bun', ['run', script], { stdio: 'inherit' })
