import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { animate, useMotionValue } from 'motion/react'

type Props = { value: number; format: (value: number) => string; className?: string }

export function Rolling({ value, format, className }: Props) {
  const label = useRef<HTMLSpanElement>(null)
  const [first] = useState(() => format(value))
  const current = useMotionValue(value)

  useEffect(() => {
    const show = (next: number) => {
      if (label.current) label.current.textContent = format(next)
    }
    if (current.get() === value) return show(value)
    const run = animate(current, value, { duration: 0.7, ease: [0.22, 1, 0.36, 1], onUpdate: show })
    return () => run.stop()
  }, [value, format, current])

  return (
    <span ref={label} className={cn('tabular-nums', className)} suppressHydrationWarning>
      {first}
    </span>
  )
}
