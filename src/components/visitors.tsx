import { Suspense } from 'react'
import { motion } from 'motion/react'
import { Flag } from '@/components/flag'
import { Globe } from '@/components/globe'
import { Rolling } from '@/components/rolling'
import type { Viewers } from '@/live/protocol'
import { settle } from '@/lib/motion'
import { grouped } from '@/lib/format'
import { text } from '@/strings'

const SHOWN = 8
const UNKNOWN = 'ZZ'
const names = new Intl.DisplayNames('en', { type: 'region' })
const whole = (value: number) => grouped(Math.round(value)) || '0'

export function Visitors({ viewers }: { viewers: Viewers | null }) {
  const countries = viewers?.countries ?? []
  const most = countries[0]?.visits ?? 1
  return (
    <section className="grid items-center gap-x-20 gap-y-10 lg:grid-cols-2">
      <Globe countries={countries} />
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">{text.visitors}</h2>
        <dl className="mt-6 flex gap-12">
          <div>
            <dt className="text-sm text-muted-foreground">{text.hereNow}</dt>
            <dd className="text-3xl font-semibold tracking-tight">
              <Rolling value={viewers?.now ?? 0} format={whole} />
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">{text.visits}</dt>
            <dd className="text-3xl font-semibold tracking-tight">
              <Rolling value={viewers?.visits ?? 0} format={whole} />
            </dd>
          </div>
        </dl>
        <ul className="mt-8 grid min-h-60 content-start gap-3 text-sm">
          <Suspense>
            {countries.slice(0, SHOWN).map((country) => (
              <motion.li key={country.code} layout="position" transition={settle} className="grid grid-cols-[1.25rem_7rem_1fr_3rem] items-center gap-3">
                <Flag code={country.code} />
                <span className="truncate">{country.code === UNKNOWN ? text.unknown : names.of(country.code)}</span>
                <motion.span
                  className="block h-2 origin-left rounded-full bg-chart-soft"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: country.visits / most }}
                  transition={settle}
                />
                <Rolling value={country.visits} format={whole} className="text-right text-muted-foreground" />
              </motion.li>
            ))}
          </Suspense>
        </ul>
      </div>
    </section>
  )
}
