import { execFileSync } from 'node:child_process'
import config from '../cloudflare.config.ts'

const FOLDERS = ['db/migrations', 'worker/migrations']
const { id } = config.worker.env.DB
if (!id) throw new Error('No database id')
const where = process.argv.includes('--remote') ? [] : ['--local']

for (const folder of FOLDERS) execFileSync('bunx', ['cf', 'd1', 'migrations', 'apply', id, '--dir', folder, ...where], { stdio: 'inherit' })
