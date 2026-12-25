import * as motion from 'motion/react-m'
import { Rolling } from '@/components/rolling'
import { settle } from '@/lib/motion'
import { cn } from '@/lib/utils'

type Props = { title: string; bars: { key: string; label: string; value: number; isQuiet?: boolean }[]; show: (value: number) => string }

export function Ranking({ title, bars, show }: Props) {
  const highest = Math.max(1, ...bars.map((bar) => bar.value))
  return (
    <section>
      <h2 className="text-base font-medium">{title}</h2>
      <ul className="mt-4 grid gap-2.5 text-sm">
        {bars.map((bar) => (
          <li key={bar.key} className="grid grid-cols-[9.5rem_minmax(0,1fr)_auto] items-center gap-3 max-[374px]:grid-cols-[8.5rem_minmax(0,1fr)_auto]">
            <span className="truncate">{bar.label}</span>
            <motion.span
              className={cn('block h-4 origin-left rounded-r-sm', bar.isQuiet ? 'bg-chart-soft' : 'bg-chart')}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: bar.value / highest }}
              transition={settle}
            />
            <Rolling value={bar.value} format={show} className="min-w-14 text-right font-medium tabular-nums" />
          </li>
        ))}
      </ul>
    </section>
  )
}
