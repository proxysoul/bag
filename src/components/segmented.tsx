import * as motion from 'motion/react-m'
import { useId } from 'react'
import { settle } from '@/lib/motion'
import { cn } from '@/lib/utils'

type Props<T extends string> = { options: { key: T; label: string }[]; value: T; onChange: (value: T) => void }

export function Segmented<T extends string>({ options, value, onChange }: Props<T>) {
  const id = useId()
  return (
    <div className="flex h-11 rounded-md lg:h-9 border bg-card p-0.5 text-sm">
      {options.map(({ key, label }) => (
        <button
          key={key}
          type="button"
          onClick={() => onChange(key)}
          className={cn(
            'relative flex-1 rounded-[5px] px-1.5 whitespace-nowrap transition-colors',
            value !== key && 'text-muted-foreground hover:text-foreground',
          )}
        >
          {value === key && <motion.span layoutId={id} className="absolute inset-0 rounded-[5px] bg-accent" transition={settle} />}
          <span className="relative">{label}</span>
        </button>
      ))}
    </div>
  )
}
