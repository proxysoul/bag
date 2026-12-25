import { useEffect } from 'react'
import { EyeIcon } from '@/components/ui/eye'
import { Rolling } from '@/components/rolling'
import { useLively } from '@/components/lively'
import type { Viewers } from '@/live/protocol'
import { cn } from '@/lib/utils'
import { text } from '@/strings'

const BLINK = 900

export function Here({ viewers }: { viewers: Viewers | null }) {
  const { ref, play } = useLively()
  const now = viewers?.now ?? 0

  useEffect(() => {
    if (!now) return
    const icon = ref.current
    icon?.startAnimation()
    const timer = setTimeout(() => icon?.stopAnimation(), BLINK)
    return () => clearTimeout(timer)
  }, [now, ref])

  return (
    <a {...play} href="#visitors" className={cn('flex items-center gap-2 text-sm whitespace-nowrap text-muted-foreground transition-[color,opacity] hover:text-foreground', !viewers && 'opacity-0')}>
      <EyeIcon ref={ref} size={16} className="shrink-0" />
      <Rolling value={now} format={(value) => text.here(Math.round(value))} />
    </a>
  )
}
