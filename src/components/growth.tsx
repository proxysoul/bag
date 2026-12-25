import * as motion from 'motion/react-m'
import { settle } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { Rolling } from './rolling'

const LABELS = 6

type Props = { title: string; bars: { key: string; label: string; value: number }[]; show: (value: number) => string; note?: string; isWritten?: boolean }

export function Growth({ title, bars, show, note, isWritten }: Props) {
  const highest = Math.max(1, ...bars.map((bar) => bar.value))
  const every = Math.ceil(bars.length / LABELS)
  const isNamed = (index: number) => (bars.length - 1 - index) % every === 0
  const gap = every > 1 ? 'gap-1 sm:gap-1.5' : 'gap-2'

  return (
    <section>
      <h2 className="text-base font-medium">{title}</h2>
      <div className={cn('mt-3 flex h-56 items-end border-b', gap)}>
        {bars.map((bar, index) => (
          <Column
            key={bar.key}
            value={bar.value}
            share={bar.value / highest}
            index={index}
            show={isNamed(index) ? show : null}
            className={isWritten ? 'written' : 'bg-chart'}
          />
        ))}
      </div>
      <div className={cn('mt-2 flex h-4 text-xs text-muted-foreground', gap)}>
        {bars.map((bar, index) => (
          <span key={bar.key} className="flex max-w-40 min-w-0 flex-1 justify-center whitespace-nowrap">
            {isNamed(index) && bar.label}
          </span>
        ))}
      </div>
      {note && <p className="mt-2 text-xs text-muted-foreground">{note}</p>}
    </section>
  )
}

type ColumnProps = { value: number; share: number; index: number; show: ((value: number) => string) | null; className: string }

function Column({ value, share, index, show, className }: ColumnProps) {
  const transition = { ...settle, delay: index * 0.03 }
  return (
    <div className="@container relative h-full max-w-40 min-w-0 flex-1">
      <div className="absolute inset-x-0 top-7 bottom-0">
        <motion.div
          className={cn('absolute inset-0 origin-bottom rounded-t-md', className)}
          initial={{ scaleY: 0 }}
          animate={{ scaleY: share }}
          transition={transition}
        />
        {show && (
          <motion.div
            className="absolute inset-x-0 flex justify-center pb-1 text-[0.6875rem] font-medium whitespace-nowrap @min-[3.25rem]:text-sm"
            initial={{ bottom: '0%' }}
            animate={{ bottom: `${share * 100}%` }}
            transition={transition}
          >
            <Rolling value={value} format={show} className="tabular-nums" />
          </motion.div>
        )}
      </div>
    </div>
  )
}
