import { useEffect, useState } from 'react'

const TICK = 1_000

export function useOnce(name: string, wait: number) {
  const [due, setDue] = useState(false)

  useEffect(() => {
    if (localStorage.getItem(name)) return
    let watched = 0
    const timer = setInterval(() => {
      if (document.hidden) return
      watched += TICK
      if (watched < wait) return
      clearInterval(timer)
      if (localStorage.getItem(name)) return
      localStorage.setItem(name, 'yes')
      setDue(true)
    }, TICK)
    return () => clearInterval(timer)
  }, [name, wait])

  return due
}
