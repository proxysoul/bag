import { NumberField } from '@/components/number-field'
import { useSalaries } from '@/data/store'
import { cn } from '@/lib/utils'
import { useText } from '@/strings/language'

export function YourSalary({ className }: { className?: string }) {
  const text = useText()
  const { yours, setYours, money, mostPay } = useSalaries()
  return (
    <label className={cn('grid gap-1.5 text-sm', className)}>
      <span className="text-muted-foreground">{text.yours}</span>
      <span className="flex h-11 items-center gap-2 rounded-md border bg-card px-4 transition-colors focus-within:border-mark">
        <NumberField className="flex-1 text-base text-mark md:text-base" most={mostPay} value={yours} onChange={setYours} />
        <span className="text-muted-foreground">{money.sign}</span>
      </span>
    </label>
  )
}
