import { ChevronDown } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Skeleton } from '@/components/ui/skeleton'
import { useSalaries } from '@/data/store'
import { signOf } from '@/lib/format'
import { useText } from '@/strings/language'

const CurrencyList = lazy(() => import('@/components/currency-list'))

export function CurrencySwitch() {
  const text = useText()
  const { currency, pickCurrency } = useSalaries()
  const [open, setOpen] = useState(false)
  const sign = signOf(text.code, currency)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          aria-label={`${sign}: ${text.currencyLabel}`}
          className="h-10 shrink-0 gap-0.5 px-2 text-muted-foreground hover:text-foreground has-[>svg]:px-2 max-[374px]:h-9 max-[374px]:px-1 max-[374px]:has-[>svg]:px-1 lg:h-9"
        >
          {sign}
          <ChevronDown className="size-3.5 opacity-60" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" collisionPadding={20} className="h-96 w-80 max-w-[calc(100vw-2.5rem)] p-1">
        <Suspense fallback={<Skeleton className="size-full" />}>
          <CurrencyList
            onPick={(code) => {
              pickCurrency(code)
              setOpen(false)
            }}
          />
        </Suspense>
      </PopoverContent>
    </Popover>
  )
}
