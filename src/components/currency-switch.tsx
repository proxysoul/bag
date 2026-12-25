import { ChevronDown } from 'lucide-react'
import { CurrencyPopover } from '@/components/currency-popover'
import { Button } from '@/components/ui/button'
import { useSalaries } from '@/data/store'
import { signOf } from '@/lib/format'
import { useText } from '@/strings/language'

export function CurrencySwitch() {
  const text = useText()
  const { currency, pickCurrency } = useSalaries()
  const sign = signOf(text.code, currency)

  return (
    <CurrencyPopover picked={[currency]} onPick={pickCurrency}>
      <Button
        variant="ghost"
        aria-label={`${sign}: ${text.currencyLabel}`}
        className="h-10 shrink-0 gap-0.5 px-2 text-muted-foreground hover:text-foreground has-[>svg]:px-2 max-[374px]:h-9 max-[374px]:px-1 max-[374px]:has-[>svg]:px-1 lg:h-9"
      >
        {sign}
        <ChevronDown className="size-3.5 opacity-60" />
      </Button>
    </CurrencyPopover>
  )
}
