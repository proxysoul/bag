import * as motion from 'motion/react-m'
import { type ComponentProps, type ReactElement, type ReactNode, useId } from 'react'
import { settle } from '@/lib/motion'
import { cn } from '@/lib/utils'

type ItemProps = ComponentProps<'button'> & { group: string; active: boolean }

const Item = ({ group, active, className, children, ...props }: ItemProps) => (
  <button
    type="button"
    className={cn(
      'relative flex-1 rounded-[5px] px-1.5 whitespace-nowrap transition-colors',
      !active && 'text-muted-foreground hover:text-foreground',
      className,
    )}
    {...props}
  >
    {active && <motion.span layoutId={group} className="absolute inset-0 rounded-[5px] bg-accent" transition={settle} />}
    <span className="relative flex items-center justify-center gap-0.5">{children}</span>
  </button>
)

type Props<T extends string> = {
  options: { key: T; label: string }[]
  value: T
  last?: { label: ReactNode; active: boolean; wrap: (item: ReactElement) => ReactNode }
  onChange: (value: T) => void
}

export function Segmented<T extends string>({ options, value, last, onChange }: Props<T>) {
  const group = useId()
  return (
    <div className="flex h-11 rounded-md lg:h-9 border bg-card p-0.5 text-sm">
      {options.map(({ key, label }) => (
        <Item key={key} group={group} active={value === key} onClick={() => onChange(key)}>
          {label}
        </Item>
      ))}
      {last?.wrap(
        <Item group={group} active={last.active}>
          {last.label}
        </Item>,
      )}
    </div>
  )
}
