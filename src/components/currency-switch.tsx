import { ChevronDown } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { Segmented } from '@/components/segmented'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Skeleton } from '@/components/ui/skeleton'
import { useSalaries } from '@/data/store'
import { KRONA } from '@/data/types'
import { signOf } from '@/lib/format'
import { useText } from '@/strings/language'

const CurrencyList = lazy(() => import('@/components/currency-list'))
const ALWAYS = [KRONA, 'EUR', 'USD']

export function CurrencySwitch() {
  const text = useText()
  const { home, currency, pickCurrency } = useSalaries()
  const [open, setOpen] = useState(false)
  const shown = ALWAYS.includes(home) ? ALWAYS : [...ALWAYS, home]
  const isOther = !shown.includes(currency)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Segmented
        options={shown.map((key) => ({ key, label: ALWAYS.includes(key) ? signOf(text.code, key) : key }))}
        value={currency}
        onChange={pickCurrency}
        last={{
          active: isOther,
          label: (
            <>
              {isOther ? currency : text.moreCurrencies}
              <ChevronDown size={14} className="shrink-0 opacity-60" />
            </>
          ),
          wrap: (item) => <PopoverTrigger asChild>{item}</PopoverTrigger>,
        }}
      />
      <PopoverContent align="end" className="h-80 w-80 max-w-[calc(100vw-2.5rem)] p-1">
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
