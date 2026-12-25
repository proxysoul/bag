import { Rolling } from '@/components/rolling'
import { Stars } from '@/components/stars'
import { BEST } from '@/data/rating'
import { tenth } from '@/lib/format'
import type { Score as Votes } from '@/live/protocol'
import { useText } from '@/strings/language'

export function Score({ score }: { score: Votes }) {
  const text = useText()
  const rows = [
    { label: text.rateData, value: score.data },
    { label: text.rateApp, value: score.app },
  ]
  return (
    <div className="mt-8 text-sm">
      <dl className="grid grid-cols-[auto_auto_1fr] items-center gap-x-5 gap-y-3">
        {rows.map(({ label, value }) => (
          <div key={label} className="contents">
            <dt>{label}</dt>
            <dd className="flex">
              <Stars score={value} />
            </dd>
            <dd className="text-muted-foreground">
              <Rolling value={value} format={(value) => tenth(value, text.code)} className="font-medium text-foreground proportional-nums" /> {text.outOf(BEST)}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-muted-foreground">{text.votes(score.votes)}</p>
    </div>
  )
}
