import { Keep } from '@/components/keep'
import { LineUp } from '@/components/line-up'
import { Rolling } from '@/components/rolling'
import { Segmented } from '@/components/segmented'
import { YourSalary } from '@/components/your-salary'
import { shareBelow } from '@/data/stats'
import { useSalaries, type Period, type Tax } from '@/data/store'
import { amount, kronor } from '@/lib/format'
import { text } from '@/strings'

const PERIODS: { key: Period; label: string }[] = [
  { key: 'month', label: text.month },
  { key: 'year', label: text.year },
]
const TAXES: { key: Tax; label: string }[] = [
  { key: 'before', label: text.before },
  { key: 'after', label: text.after },
]

export function Answer() {
  const { catalog, answer, yours, convert, period, setPeriod, tax, setTax } = useSalaries()
  const { summary, crowd } = answer

  return (
    <section className="grid gap-x-16 gap-y-12 lg:grid-cols-[20rem_minmax(0,1fr)]">
      <div>
        <p className="flex h-6 items-center gap-2 text-sm">
          <span className="truncate font-medium">{answer.label}</span>
          <span className="whitespace-nowrap text-muted-foreground">{text.peopleCount(summary.count)}</span>
        </p>
        {catalog.sample && <p className="mt-1 text-sm text-mark">{text.sample}</p>}
        <p className="mt-5 text-sm text-muted-foreground">{text.normal}</p>
        <Rolling value={convert(summary.middle)} format={kronor} className="mt-0.5 block text-5xl font-semibold tracking-tight" />
        <p className="mt-2 text-sm">{text.half(amount(convert(summary.lower)), amount(convert(summary.upper)))}</p>
        <div className="mt-5 grid grid-cols-[5fr_6fr] gap-2">
          <Segmented options={PERIODS} value={period} onChange={setPeriod} />
          <Segmented options={TAXES} value={tax} onChange={setTax} />
        </div>
        <div className="mt-6">
          <Keep pay={summary.middle} />
        </div>
        <YourSalary className="mt-7" />
        <p className="mt-2 min-h-5 text-sm text-mark">{yours !== null && text.below(shareBelow(crowd.salaries, yours), crowd.label)}</p>
      </div>
      <LineUp />
    </section>
  )
}
