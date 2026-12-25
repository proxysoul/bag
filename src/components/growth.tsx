import { motion } from 'motion/react'
import type { Group } from '@/data/stats'
import { cn } from '@/lib/utils'
import { settle } from '@/lib/motion'
import { Rolling } from './rolling'

const MOST = 6

type Props = { title: string; groups: Group[]; show: (value: number) => string; className?: string }

export function Growth({ title, groups, show, className }: Props) {
  const columns = groups.slice(-MOST)
  const highest = Math.max(1, ...columns.map((group) => group.middle))

  return (
    <section className={className}>
      <h2 className="text-base font-medium">{title}</h2>
      <div className="mt-3 flex h-56 items-end gap-2 border-b">
        {columns.map((group, index) => {
          const share = group.middle / highest
          const transition = { ...settle, delay: index * 0.05 }
          return (
            <div key={group.key} className="flex h-full max-w-32 min-w-0 flex-1 flex-col pt-6">
              <div className="relative flex-1">
                <motion.div
                  className={cn('absolute inset-0 origin-bottom rounded-t-md transition-colors duration-500', group.middle === highest ? 'bg-chart' : 'bg-chart-soft')}
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: share }}
                  transition={transition}
                />
                <motion.div
                  className="absolute inset-x-0 flex justify-center pb-1 text-sm font-medium whitespace-nowrap"
                  initial={{ bottom: '0%' }}
                  animate={{ bottom: `${share * 100}%` }}
                  transition={transition}
                >
                  <Rolling value={group.middle} format={show} className="tabular-nums" />
                </motion.div>
              </div>
            </div>
          )
        })}
      </div>
      <div className="mt-2 flex h-4 gap-2 text-xs text-muted-foreground">
        {columns.map((group) => (
          <span key={group.key} className="max-w-32 min-w-0 flex-1 truncate text-center">
            {group.label}
          </span>
        ))}
      </div>
    </section>
  )
}
