import { use } from 'react'
import { Earth } from 'lucide-react'
import { cn } from '@/lib/utils'

const files = import.meta.glob<string>('/node_modules/flag-icons/flags/1x1/*.svg', { query: '?url', import: 'default' })
const loaded = new Map<string, Promise<string | null>>()

const flagOf = (code: string) => {
  const known = loaded.get(code)
  if (known) return known
  const load = files[`/node_modules/flag-icons/flags/1x1/${code.toLowerCase()}.svg`]
  const flag = load ? load() : Promise.resolve(null)
  loaded.set(code, flag)
  return flag
}

export function Flag({ code, className }: { code: string; className?: string }) {
  const source = use(flagOf(code))
  return source ? <img src={source} alt="" className={cn('size-5 rounded-full object-cover ring-1 ring-foreground/10', className)} /> : <Earth className={cn('size-5 text-muted-foreground', className)} strokeWidth={1.5} />
}
