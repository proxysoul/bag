declare module 'app-html' {
  import type { Language } from '@/strings'
  import type { Wire } from '@/data/types'
  export function render(wire: Wire, pathname: string, language: Language): string
}
