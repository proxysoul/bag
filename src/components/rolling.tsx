import { useEffect, useRef } from 'react'
import { animate, useMotionValue } from 'motion/react'

type Props = { value: number; format: (value: number) => string; className?: string }

export function Rolling({ value, format, className }: Props) {
  const label = useRef<HTMLSpanElement>(null)
  const current = useMotionValue(value)

  useEffect(() => {
    const show = (next: number) => {
      if (label.current) label.current.textContent = format(next)
    }
    show(current.get())
    const run = animate(current, value, { duration: 0.7, ease: [0.22, 1, 0.36, 1], onUpdate: show })
    return () => run.stop()
  }, [value, format, current])

  return <span ref={label} className={className} style={{ fontVariantNumeric: 'tabular-nums' }} />
}
