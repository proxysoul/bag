import { useState } from 'react'
import { Star } from 'lucide-react'
import { AnimatePresence } from 'motion/react'
import * as motion from 'motion/react-m'
import { CheckIcon } from '@/components/ui/check'
import { XIcon } from '@/components/ui/x'
import { IconButton } from '@/components/lively'
import { SCORES, type Rating } from '@/data/rating'
import { settle } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { useText } from '@/strings/language'

const GOODBYE = 1_600

const isFull = (rating: Partial<Rating>): rating is Rating => rating.data !== undefined && rating.app !== undefined

export default function RateCard() {
  const text = useText()
  const [shown, setShown] = useState(true)
  const [rating, setRating] = useState<Partial<Rating>>({})
  const [state, setState] = useState<'open' | 'sending' | 'failed' | 'sent'>('open')
  const close = () => setShown(false)

  async function send() {
    if (!isFull(rating)) return
    setState('sending')
    const response = await fetch('/api/ratings', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(rating),
    }).catch(() => null)
    setState(response?.ok ? 'sent' : 'failed')
    if (response?.ok) setTimeout(close, GOODBYE)
  }

  return (
    <AnimatePresence>
      {shown && (
        <motion.section
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          transition={settle}
          className="fixed inset-x-4 bottom-4 z-40 rounded-xl border bg-popover p-5 shadow-[0_16px_48px_-16px_rgb(20_40_80/0.45)] sm:left-auto sm:w-84"
        >
          <div className="flex h-8 items-center justify-between">
            <h2 className="font-medium">{state === 'sent' ? text.thanks : text.rate}</h2>
            <IconButton variant="ghost" size="icon" icon={XIcon} aria-label={text.close} className="-mr-2 size-8" onClick={close} />
          </div>
          <div className={cn('transition-opacity', state === 'sent' && 'pointer-events-none opacity-30')}>
            <PickStars label={text.rateData} value={rating.data} onChange={(data) => setRating({ ...rating, data })} />
            <PickStars label={text.rateApp} value={rating.app} onChange={(app) => setRating({ ...rating, app })} />
            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm text-mark">{state === 'failed' && text.failed}</span>
              <IconButton icon={CheckIcon} disabled={!isFull(rating) || state === 'sending'} onClick={send}>
                {text.rateSend}
              </IconButton>
            </div>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  )
}

function PickStars({ label, value = 0, onChange }: { label: string; value?: number; onChange: (value: number) => void }) {
  const [over, setOver] = useState(0)
  const lit = over || value
  return (
    <div className="mt-2 flex items-center justify-between text-sm">
      <span>{label}</span>
      <div className="-mr-1.5 flex" onPointerLeave={() => setOver(0)}>
        {SCORES.map((score) => (
          <motion.button
            key={score}
            type="button"
            aria-label={`${label}: ${score}`}
            onPointerEnter={() => setOver(score)}
            onClick={() => onChange(score)}
            whileTap={{ scale: 0.8 }}
            className="grid h-11 w-10 place-items-center"
          >
            <motion.span animate={{ scale: score <= lit ? 1 : 0.86 }} transition={settle}>
              <Star size={26} strokeWidth={0} className="transition-colors duration-150" fill={score <= lit ? 'var(--star)' : 'var(--border)'} />
            </motion.span>
          </motion.button>
        ))}
      </div>
    </div>
  )
}
