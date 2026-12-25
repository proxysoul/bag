import { useState } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useLively, type AnimatedIcon } from '@/components/lively'
import { cn } from '@/lib/utils'
import type { Choice } from '@/data/types'

const ANY = 'any'

type Props = {
  value: string | null
  options: Choice[]
  name: string
  any?: string
  icon?: AnimatedIcon
  className?: string
  onChange: (value: string | null) => void
}

export function Pick({ value, options, name, any = '', icon: Icon, className, onChange }: Props) {
  const { ref, play } = useLively()
  const [open, setOpen] = useState(false)
  const label = options.find((option) => option.key === value)?.label ?? any
  return (
    <Select open={open} onOpenChange={setOpen} value={value ?? (any ? ANY : '')} onValueChange={(next) => onChange(next === ANY ? null : next)}>
      <SelectTrigger
        {...play}
        aria-label={label ? `${name}: ${label}` : name}
        className={cn('min-w-0 cursor-pointer shadow-none *:data-[slot=select-value]:flex-1 *:data-[slot=select-value]:text-left focus-visible:ring-0', className)}
      >
        {Icon && <Icon ref={ref} size={15} className="shrink-0" />}
        <SelectValue>{label}</SelectValue>
      </SelectTrigger>
      {open && (
        <SelectContent position="popper" className="max-h-80">
          {any && <SelectItem value={ANY}>{any}</SelectItem>}
          {options.map((option) => (
            <SelectItem key={option.key} value={option.key}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      )}
    </Select>
  )
}
