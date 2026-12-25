import { Keep } from '@/components/keep'
import { LineUp } from '@/components/line-up'
import { OfficialSource } from '@/components/official-source'
import { Rolling } from '@/components/rolling'
import { Segmented } from '@/components/segmented'
import { YourSalary } from '@/components/your-salary'
import { shareBelow } from '@/data/stats'
import { useSalaries, type Period, type Tax } from '@/data/store'
import { amount, kronor } from '@/lib/format'
import { useText } from '@/strings/language'

export function Answer() {
  const text = useText()
  const { answer, yours, convert, period, setPeriod, tax, setTax } = useSalaries()
  const { summary, crowd, officialNow } = answer
  const periods: { key: Period; label: string }[] = [
    { key: 'month', label: text.month },
    { key: 'year', label: text.year },
  ]
  const taxes: { key: Tax; label: string }[] = [
    { key: 'before', label: text.before },
    { key: 'after', label: text.after },
  ]
  const written = summary.count > 0
  const pay = written ? summary.middle : (officialNow?.middle ?? 0)
  const lower = written ? summary.lower : officialNow?.lower
  const upper = written ? summary.upper : officialNow?.upper

  return (
    <section className="grid gap-x-16 gap-y-12 lg:grid-cols-[20rem_minmax(0,1fr)]">
      <div>
        <p className="flex h-6 items-center gap-2 text-sm">
          <span className="truncate font-medium">{answer.label}</span>
          {answer.other && <span className="truncate text-muted-foreground">{answer.other}</span>}
          <span className="whitespace-nowrap text-muted-foreground">{text.peopleCount(summary.count)}</span>
        </p>
        <p className="mt-5 flex items-center gap-2 text-sm text-muted-foreground">
          {written || !officialNow ? (
            text.normal
          ) : (
            <>
              <span className="official size-3 rounded-[3px]" />
              {text.officialPay}, <OfficialSource name={text.scb} /> {officialNow.year}
            </>
          )}
        </p>
        <Rolling value={convert(pay)} format={kronor} className="mt-0.5 block text-5xl font-semibold tracking-tight" />
        <p className="mt-2 min-h-5 text-sm">{lower && upper ? text.half(amount(convert(lower)), amount(convert(upper))) : ''}</p>
        {written && officialNow && (
          <p className="mt-3 flex items-center gap-2 text-sm whitespace-nowrap">
            <span className="official size-3 rounded-[3px]" />
            <Rolling value={convert(officialNow.middle)} format={kronor} className="font-medium" />
            <span className="text-muted-foreground">
              {text.officialPay}, <OfficialSource name={text.scb} /> {officialNow.year}
            </span>
          </p>
        )}
        <div className="mt-5 grid grid-cols-[5fr_6fr] gap-2">
          <Segmented options={periods} value={period} onChange={setPeriod} />
          <Segmented options={taxes} value={tax} onChange={setTax} />
        </div>
        <div className="mt-6">
          <Keep pay={pay} />
        </div>
        <YourSalary className="mt-7" />
        <p className="mt-2 min-h-5 text-sm text-mark">{yours !== null && text.below(shareBelow(crowd.salaries, yours), crowd.label)}</p>
      </div>
      <LineUp />
    </section>
  )
}
