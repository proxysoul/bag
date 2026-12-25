declare module 'app-html' {
  import type { Language } from '@/strings'
  import type { Wire } from '@/data/types'
  export function render(wire: Wire, href: string, language: Language): string
}
