import * as motion from 'motion/react-m'
import { settle } from '@/lib/motion'
import { Rolling } from '@/components/rolling'
import { useSalaries } from '@/data/store'
import { kronor } from '@/lib/format'
import { taxOf } from '@/lib/tax'
import { useText } from '@/strings/language'

export function Keep({ pay }: { pay: number }) {
  const text = useText()
  const { inPeriod } = useSalaries()
  const tax = taxOf(pay)
  const kept = pay ? (pay - tax) / pay : 1
  return (
    <div className="text-sm">
      <div className="flex h-3 gap-0.5 overflow-hidden rounded-full">
        <motion.span className="h-full bg-chart" initial={false} animate={{ width: `${kept * 100}%` }} transition={settle} />
        <span className="h-full flex-1 bg-chart-soft" />
      </div>
      <div className="mt-2 flex justify-between gap-4">
        <p>
          <span className="block text-muted-foreground">{text.keep}</span>
          <Rolling value={inPeriod(pay - tax)} format={kronor} className="font-medium" />
        </p>
        <p className="text-right">
          <span className="block text-muted-foreground">{text.tax}</span>
          <Rolling value={inPeriod(tax)} format={kronor} className="font-medium" />
        </p>
      </div>
    </div>
  )
}
