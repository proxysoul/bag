import { Keep } from '@/components/keep'
import { LineUp } from '@/components/line-up'
import { OfficialSource } from '@/components/official-source'
import { Rolling } from '@/components/rolling'
import { Segmented } from '@/components/segmented'
import { YourSalary } from '@/components/your-salary'
import type { Period, Tax } from '@/data/address'
import { useSalaries } from '@/data/store'
import { ALL_JOBS } from '@/data/types'
import { cn } from '@/lib/utils'
import { useText } from '@/strings/language'

const LONG = 10

export function Answer() {
  const text = useText()
  const { answer, rank, isFriend, convert, period, setPeriod, tax, setTax, money } = useSalaries()
  const { summary, crowd, official, area, group, pay, lower, upper } = answer
  const periods: { key: Period; label: string }[] = [
    { key: 'month', label: text.month },
    { key: 'year', label: text.year },
  ]
  const taxes: { key: Tax; label: string }[] = [
    { key: 'before', label: text.before },
    { key: 'after', label: text.after },
  ]

  return (
    <section className="grid gap-x-16 gap-y-12 lg:grid-cols-[20rem_minmax(0,1fr)]">
      <div>
        <p className="flex h-6 items-center gap-2 text-sm">
          <span className="truncate font-medium">{answer.label}</span>
          {answer.other && <span className="truncate text-muted-foreground">{answer.other}</span>}
          {!official && <span className="whitespace-nowrap text-muted-foreground">{text.peopleCount(summary.count)}</span>}
        </p>
        <p className="mt-5 text-sm text-muted-foreground">
          {area ? text.averageIn(text.areas[area]) : text.normal}
          {official && (
            <>
              , <OfficialSource name={text.scb} /> {official.year}
            </>
          )}
        </p>
        <Rolling
          value={convert(pay)}
          format={money.full}
          className={cn(
            'mt-0.5 block text-5xl leading-12 font-semibold tracking-tight whitespace-nowrap',
            money.full(convert(pay)).length > LONG && 'max-sm:text-[2.6rem]',
          )}
        />
        <p className="mt-2 min-h-5 text-sm">{lower && upper ? text.half(money.first(convert(lower)), money.full(convert(upper))) : ''}</p>
        {official && group && <p className="mt-1 text-sm text-muted-foreground">{text.covers(group.employees, group.code === ALL_JOBS ? null : group.name)}</p>}
        {official && summary.count > 0 && (
          <p className="mt-3 flex items-center gap-2 text-sm whitespace-nowrap">
            <span className="written size-3 rounded-[3px]" />
            <Rolling value={convert(summary.middle)} format={money.full} className="font-medium" />
            <span className="text-muted-foreground">{text.wrote(summary.count)}</span>
          </p>
        )}
        <div className="mt-5 grid grid-cols-[5fr_6fr] gap-2 max-[350px]:grid-cols-1">
          <Segmented options={periods} value={period} onChange={setPeriod} />
          <Segmented options={taxes} value={tax} onChange={setTax} />
        </div>
        <div className="mt-6">
          <Keep pay={pay} />
        </div>
        <YourSalary className="mt-7" />
        <p className="mt-2 min-h-5 text-sm text-mark">{rank && (isFriend ? text.belowFriend : text.below)(text.rank(rank), crowd)}</p>
      </div>
      <LineUp />
    </section>
  )
}
