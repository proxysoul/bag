import { Plus } from 'lucide-react'
import { CurrencyPopover } from '@/components/currency-popover'
import { Button } from '@/components/ui/button'
import { MOST_ALSO } from '@/data/address'
import { useSalaries } from '@/data/store'
import { type Currency, KRONA } from '@/data/types'
import { signOf } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useText } from '@/strings/language'

const chip = 'h-10 min-w-10 px-2.5 font-normal shadow-none lg:h-9'

export function AlsoCurrencies({ value, onChange }: { value: Currency[]; onChange: (value: Currency[]) => void }) {
  const text = useText()
  const { currency } = useSalaries()
  const shown = [...new Set([KRONA, 'EUR', 'USD', ...value])].filter((code) => code !== currency)
  const isFull = value.length === MOST_ALSO
  const toggle = (code: Currency) => {
    if (value.includes(code)) onChange(value.filter((picked) => picked !== code))
    else if (!isFull) onChange([...value, code])
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5 text-sm">
      <span className="mr-auto">{text.also}</span>
      {shown.map((code) => {
        const isPicked = value.includes(code)
        return (
          <Button
            key={code}
            type="button"
            variant="outline"
            aria-pressed={isPicked}
            disabled={isFull && !isPicked}
            onClick={() => toggle(code)}
            className={cn(chip, isPicked && 'border-foreground bg-accent dark:border-foreground dark:bg-accent')}
          >
            {signOf(text.code, code)}
          </Button>
        )
      })}
      <CurrencyPopover picked={value} without={currency} onPick={toggle}>
        <Button
          type="button"
          variant="outline"
          aria-label={text.searchCurrency}
          disabled={isFull}
          className={cn(chip, 'has-[>svg]:px-2.5', isFull && 'max-[374px]:hidden')}
        >
          <Plus />
        </Button>
      </CurrencyPopover>
    </div>
  )
}
