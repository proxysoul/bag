import { AnimatePresence } from 'motion/react'
import * as motion from 'motion/react-m'
import { UserRound } from 'lucide-react'
import { settle } from '@/lib/motion'
import { Rolling } from '@/components/rolling'
import { lineUp } from '@/data/stats'
import { useSalaries } from '@/data/store'
import { amount, thousands } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useText } from '@/strings/language'

export function LineUp() {
  const text = useText()
  const { answer, convert, yours } = useSalaries()
  const written = answer.salaries.length > 0
  const people = written ? lineUp(answer.salaries) : (answer.officialNow?.line ?? [])
  const spots = people.map((pay, index) => ({ key: String(index), pay, you: false }))
  if (yours !== null && people.length) spots.splice(people.filter((pay) => pay < yours).length, 0, { key: 'you', pay: yours, you: true })
  const most = Math.max(1, ...spots.map((spot) => spot.pay))
  const centre = (people.length - 1) / 2
  const isMiddle = (key: string) => Math.abs(Number(key) - centre) < 1

  const noteOf = ({ key, you }: (typeof spots)[number]) => {
    if (you) return text.you
    if (key === '0') return people.length > 1 ? text.lowest : ''
    if (key === String(people.length - 1)) return text.highest
    return people.length > 2 && Number(key) === Math.floor(centre) ? text.middle : ''
  }

  return (
    <figure className="flex min-w-0 flex-col">
      <figcaption className="text-base font-medium">{written ? text.lineUp(people.length) : people.length > 0 && text.officialLine}</figcaption>
      <div className="mt-4 flex h-72 items-end gap-1 border-b border-foreground/20 sm:gap-2 lg:h-80">
        <AnimatePresence initial={false} mode="popLayout">
          {spots.map((spot, index) => (
            <motion.div
              key={spot.key}
              layout="position"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={settle}
              className={cn('relative h-full max-w-24 min-w-0 flex-1', spot.you && 'text-mark')}
            >
              <div className="absolute inset-x-0 top-14 bottom-0">
                <motion.div
                  className={cn('absolute inset-0 origin-bottom rounded-t-md transition-colors duration-500', spot.you ? 'bg-mark' : !written ? 'official' : isMiddle(spot.key) ? 'bg-chart' : 'bg-chart-soft')}
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: spot.pay / most }}
                  transition={{ ...settle, delay: index * 0.04 }}
                />
                <motion.div
                  className="absolute inset-x-0 grid justify-items-center gap-1"
                  initial={{ bottom: '0%' }}
                  animate={{ bottom: `${(spot.pay / most) * 100}%` }}
                  transition={{ ...settle, delay: index * 0.04 }}
                >
                  <Rolling value={convert(spot.pay)} format={amount} className="text-sm font-medium max-sm:hidden" />
                  <Rolling value={convert(spot.pay)} format={thousands} className="text-xs font-medium sm:hidden" />
                  <UserRound className="size-5 sm:size-6" fill="currentColor" strokeWidth={1.5} />
                </motion.div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <div className="mt-2 flex h-5 gap-1 text-xs text-muted-foreground sm:gap-2 sm:text-sm">
        {spots.map((spot) => (
          <span key={spot.key} className={cn('flex max-w-24 min-w-0 flex-1 justify-center whitespace-nowrap', spot.you && 'font-medium text-mark')}>
            <span className={cn(yours !== null && noteOf(spot) === text.middle && 'max-sm:hidden')}>{noteOf(spot)}</span>
          </span>
        ))}
      </div>
    </figure>
  )
}
