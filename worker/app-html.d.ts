declare module 'app-html' {
  import type { Wire } from '@/data/types'
  export function render(wire: Wire, path: string): string
}
