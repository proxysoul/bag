import { useSyncExternalStore } from 'react'

const query = matchMedia('(prefers-color-scheme: dark)')

const watch = (change: () => void) => {
  query.addEventListener('change', change)
  return () => query.removeEventListener('change', change)
}

export const useDark = () => useSyncExternalStore(watch, () => query.matches)
