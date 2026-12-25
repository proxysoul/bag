declare module 'app-html' {
  import type { Wire } from '@/data/types'
  import type { Language } from '@/strings'
  export function render(wire: Wire, href: string, language: Language): string
}
