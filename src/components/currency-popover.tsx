import { lazy, type ReactElement, Suspense, useState } from 'react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Skeleton } from '@/components/ui/skeleton'
import type { Currency } from '@/data/types'

const CurrencyList = lazy(() => import('@/components/currency-list'))

type Props = { children: ReactElement; picked: Currency[]; without?: Currency; onPick: (code: Currency) => void }

export function CurrencyPopover({ children, onPick, ...list }: Props) {
  const [open, setOpen] = useState(false)
  return (
    <Popover modal open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent align="end" collisionPadding={20} className="h-96 max-h-(--radix-popover-content-available-height) w-80 max-w-[calc(100vw-2.5rem)] p-1">
        <Suspense fallback={<Skeleton className="size-full" />}>
          <CurrencyList
            {...list}
            onPick={(code) => {
              onPick(code)
              setOpen(false)
            }}
          />
        </Suspense>
      </PopoverContent>
    </Popover>
  )
}
