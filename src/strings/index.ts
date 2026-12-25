import { en, type Language, type Strings } from './en'
import { sv } from './sv'

export type { Language, Strings }

export const strings: Record<Language, Strings> = { sv, en }

const isLanguage = (value: string): value is Language => value in strings

export function splitPath(pathname: string): { language: Language | null; path: string } {
  const [, first, ...rest] = pathname.split('/')
  return isLanguage(first) ? { language: first, path: `/${rest.join('/')}` } : { language: null, path: pathname }
}

export const joinPath = (language: Language | null, path: string) => (language ? `/${language}${path === '/' ? '' : path}` : path)
