import { useSyncExternalStore } from 'react'

const KEY = 'theme'

const page = () => document.documentElement.dataset
const system = () => matchMedia('(prefers-color-scheme: dark)')
const isDark = () => (page().theme ? page().theme === 'dark' : system().matches)

const listeners = new Set<() => void>()

const watch = (change: () => void) => {
  listeners.add(change)
  system().addEventListener('change', change)
  return () => {
    listeners.delete(change)
    system().removeEventListener('change', change)
  }
}

export function toggleTheme() {
  const next = isDark() ? 'light' : 'dark'
  const apply = () => {
    page().theme = next
    localStorage.setItem(KEY, next)
    for (const change of listeners) change()
  }
  if (document.startViewTransition) document.startViewTransition(apply)
  else apply()
}

export const useDark = () => useSyncExternalStore(watch, isDark, () => false)
