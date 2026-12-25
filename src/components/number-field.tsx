import type { ComponentProps } from 'react'
import { Input } from '@/components/ui/input'
import { digits, grouped } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useText } from '@/strings/language'

type Props = Omit<ComponentProps<typeof Input>, 'value' | 'onChange'> & {
  value: number | null
  most: number
  onChange: (value: number | null) => void
}

export function NumberField({ value, most, onChange, className, ...props }: Props) {
  const text = useText()
  return (
    <Input
      inputMode="numeric"
      autoComplete="off"
      value={value === 0 ? '0' : grouped(value ?? 0, text.code)}
      onChange={(event) => {
        const typed = event.target.value
        onChange(/\d/.test(typed) ? Math.min(digits(typed), most) : null)
      }}
      className={cn('h-auto rounded-none border-0 bg-transparent p-0 tabular-nums shadow-none focus-visible:ring-0 dark:bg-transparent', className)}
      {...props}
    />
  )
}
