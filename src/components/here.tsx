import { useEffect } from 'react'
import { useLively } from '@/components/lively'
import { Rolling } from '@/components/rolling'
import { Stars } from '@/components/stars'
import { EyeIcon } from '@/components/ui/eye'
import { Skeleton } from '@/components/ui/skeleton'
import { tenth } from '@/lib/format'
import type { Viewers } from '@/live/protocol'
import { useText } from '@/strings/language'

const BLINK = 900

export function Here({ viewers }: { viewers: Viewers | null }) {
  const text = useText()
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
    <a
      {...play}
      href="#visitors"
      className="flex items-center gap-2 max-[350px]:hidden text-sm whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground"
    >
      <EyeIcon ref={ref} size={16} className="shrink-0" />
      {viewers ? (
        <>
          <Rolling value={now} format={(value) => text.here(Math.round(value))} className="max-sm:hidden" />
          <Rolling value={now} format={(value) => String(Math.round(value))} className="sm:hidden" />
          <span className="flex items-center gap-4 max-lg:hidden">
            <Rolling value={viewers.visits} format={(value) => text.visitsSoFar(Math.round(value))} className="ml-3" />
            {viewers.score && (
              <span className="flex items-center gap-2">
                <Stars score={(viewers.score.data + viewers.score.app) / 2} size={15} />
                <Rolling value={(viewers.score.data + viewers.score.app) / 2} format={(value) => tenth(value, text.code)} className="proportional-nums" />
              </span>
            )}
          </span>
        </>
      ) : (
        <>
          <Skeleton className="h-4 w-4 bg-foreground/10 sm:w-18" />
          <Skeleton className="ml-3 h-4 w-15 bg-foreground/10 max-lg:hidden" />
        </>
      )}
    </a>
  )
}
