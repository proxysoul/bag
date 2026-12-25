import * as motion from 'motion/react-m'
import { settle } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { Rolling } from './rolling'

const MOST = 6

type Bar = { key: string; label: string; people: number | null; official?: number | null }

type Props = { title: string; bars: Bar[]; show: (value: number) => string }

export function Growth({ title, bars, show }: Props) {
  const columns = bars.slice(-MOST)
  const highest = Math.max(1, ...columns.flatMap((bar) => [bar.people ?? 0, bar.official ?? 0]))

  return (
    <section>
      <h2 className="text-base font-medium">{title}</h2>
      <div className="mt-3 flex h-56 items-end gap-2 border-b">
        {columns.map((bar, index) => (
          <div key={bar.key} className="flex h-full max-w-40 min-w-0 flex-1 gap-0.5">
            {bar.people !== null && <Column value={bar.people} share={bar.people / highest} index={index} show={show} className="bg-chart" />}
            {bar.official != null && <Column value={bar.official} share={bar.official / highest} index={index} show={show} className="official" />}
          </div>
        ))}
      </div>
      <div className="mt-2 flex h-4 gap-2 text-xs text-muted-foreground">
        {columns.map((bar) => (
          <span key={bar.key} className="max-w-40 min-w-0 flex-1 truncate text-center">
            {bar.label}
          </span>
        ))}
      </div>
    </section>
  )
}

type ColumnProps = { value: number; share: number; index: number; show: (value: number) => string; className: string }

function Column({ value, share, index, show, className }: ColumnProps) {
  const transition = { ...settle, delay: index * 0.05 }
  return (
    <div className="@container relative mt-7 min-w-0 flex-1">
      <motion.div
        className={cn('absolute inset-0 origin-bottom rounded-t-md', className)}
        initial={{ scaleY: 0 }}
        animate={{ scaleY: share }}
        transition={transition}
      />
      <motion.div
        className="absolute inset-x-0 flex justify-center pb-1 text-[0.6875rem] font-medium whitespace-nowrap @min-[3.25rem]:text-sm"
        initial={{ bottom: '0%' }}
        animate={{ bottom: `${share * 100}%` }}
        transition={transition}
      >
        <Rolling value={value} format={show} className="tabular-nums" />
      </motion.div>
    </div>
  )
}
