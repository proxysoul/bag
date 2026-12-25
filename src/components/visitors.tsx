import { useInView } from 'motion/react'
import * as motion from 'motion/react-m'
import { lazy, Suspense, useRef } from 'react'
import { Flag, UNKNOWN } from '@/components/flag'
import { Rolling } from '@/components/rolling'
import { Score } from '@/components/score'
import { Skeleton } from '@/components/ui/skeleton'
import { grouped } from '@/lib/format'
import { settle } from '@/lib/motion'
import type { Viewers } from '@/live/protocol'
import { useText } from '@/strings/language'

const PLACES = [1, 2, 3, 4, 5, 6, 7, 8]
const Globe = lazy(() => import('@/components/globe'))
const names = { sv: new Intl.DisplayNames('sv', { type: 'region' }), en: new Intl.DisplayNames('en', { type: 'region' }) }
const whole = { sv: (value: number) => grouped(Math.round(value), 'sv') || '0', en: (value: number) => grouped(Math.round(value), 'en') || '0' }
const row = 'grid h-5 grid-cols-[1.25rem_7rem_1fr_3rem] items-center gap-3'

const GlobeSkeleton = () => (
  <div className="grid size-full place-items-center">
    <Skeleton className="size-3/4 rounded-full bg-hero" />
  </div>
)

const RowSkeleton = () => (
  <li className={row}>
    <Skeleton className="size-5 rounded-full" />
    <Skeleton className="h-3.5 w-20" />
    <Skeleton className="h-2 rounded-full" />
    <Skeleton className="ml-auto h-3.5 w-6" />
  </li>
)

const Count = ({ label, value }: { label: string; value?: number }) => {
  const text = useText()
  return (
    <div>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="flex h-9 items-center text-3xl font-semibold tracking-tight">
        {value === undefined ? <Skeleton className="h-7 w-14" /> : <Rolling value={value} format={whole[text.code]} />}
      </dd>
    </div>
  )
}

export function Visitors({ viewers }: { viewers: Viewers | null }) {
  const text = useText()
  const countries = viewers?.countries ?? []
  const stage = useRef<HTMLDivElement>(null)
  const near = useInView(stage, { once: true, margin: '400px' })
  const most = countries[0]?.visits ?? 1
  return (
    <section className="grid items-center gap-x-20 gap-y-10 lg:grid-cols-2">
      <div ref={stage} className="mx-auto aspect-square w-full max-w-115">
        {near ? (
          <Suspense fallback={<GlobeSkeleton />}>
            <Globe countries={countries} />
          </Suspense>
        ) : (
          <GlobeSkeleton />
        )}
      </div>
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">{text.visitors}</h2>
        <dl className="mt-6 flex gap-12">
          <Count label={text.hereNow} value={viewers?.now} />
          <Count label={text.visits} value={viewers?.visits} />
        </dl>
        <ul className="mt-8 grid min-h-61 content-start gap-3 text-sm">
          {!viewers && PLACES.map((place) => <RowSkeleton key={place} />)}
          {countries.slice(0, PLACES.length).map((country) => (
            <motion.li key={country.code} layout="position" transition={settle} className={row}>
              <Flag code={country.code} />
              <span className="truncate">{country.code === UNKNOWN ? text.unknown : names[text.code].of(country.code)}</span>
              <motion.span
                className="block h-2 origin-left rounded-full bg-chart-soft"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: country.visits / most }}
                transition={settle}
              />
              <Rolling value={country.visits} format={whole[text.code]} className="text-right text-muted-foreground" />
            </motion.li>
          ))}
        </ul>
        {viewers?.score && <Score score={viewers.score} />}
      </div>
    </section>
  )
}
