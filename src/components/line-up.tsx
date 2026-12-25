import { UserRound } from 'lucide-react'
import { AnimatePresence } from 'motion/react'
import * as motion from 'motion/react-m'
import { Rolling } from '@/components/rolling'
import { ShareButton } from '@/components/share'
import { type Spot, spotsOf } from '@/data/answer'
import { useSalaries } from '@/data/store'
import { settle } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { useText } from '@/strings/language'

export function LineUp() {
  const text = useText()
  const { answer, convert, money, marked, isFriend } = useSalaries()
  const { fromScb, line, centre } = answer
  const spots = spotsOf(line, marked, centre)
  const notes = { lowest: fromScb ? text.low : text.lowest, middle: text.middle, highest: fromScb ? text.high : text.highest }
  const most = Math.max(1, ...spots.map((spot) => spot.pay))
  const noteOf = ({ mine, note }: Spot) => (mine ? (isFriend ? text.friend : text.you) : note && notes[note])

  return (
    <figure className="flex min-w-0 flex-col">
      <div className="flex h-9 items-center justify-between gap-4">
        <figcaption className="text-base font-medium">{fromScb ? text.scbLine : line.length > 0 && text.lineUp(line.length)}</figcaption>
        <ShareButton />
      </div>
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
              className={cn('relative h-full min-w-0 flex-1', !fromScb && 'max-w-24', spot.mine && 'text-mark')}
            >
              <div className="absolute inset-x-0 top-14 bottom-0">
                <motion.div
                  className={cn(
                    'absolute inset-0 origin-bottom rounded-t-md transition-colors duration-500',
                    spot.mine ? 'bg-mark' : spot.middle ? 'bg-chart' : 'bg-chart-soft',
                  )}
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
                  <Rolling value={convert(spot.pay)} format={money.amount} className="text-sm font-medium max-sm:hidden" />
                  <Rolling value={convert(spot.pay)} format={money.short} className="text-xs font-medium sm:hidden" />
                  <UserRound className="size-5 sm:size-6" fill="currentColor" strokeWidth={1.5} />
                </motion.div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <div className="mt-2 flex h-5 gap-1 text-xs text-muted-foreground sm:gap-2 sm:text-sm">
        {spots.map((spot) => (
          <span
            key={spot.key}
            className={cn('flex min-w-0 flex-1 justify-center whitespace-nowrap', !fromScb && 'max-w-24', spot.mine && 'font-medium text-mark')}
          >
            <span className={cn(marked !== null && spot.note === 'middle' && 'max-sm:hidden')}>{noteOf(spot)}</span>
          </span>
        ))}
      </div>
    </figure>
  )
}
