import { Command as CommandPrimitive } from 'cmdk'
import { useState } from 'react'
import { Command, CommandEmpty, CommandItem, CommandList } from '@/components/ui/command'
import { Popover, PopoverAnchor, PopoverContent } from '@/components/ui/popover'
import { plain, rankOf } from '@/data/search'
import { useSalaries } from '@/data/store'
import { cn } from '@/lib/utils'
import { useText } from '@/strings/language'

const SHOWN = 7

type Props = {
  value: string
  hint: string
  className?: string
  side?: 'top' | 'bottom'
  autoFocus?: boolean
  onChange: (job: { key: string; label: string } | null) => void
}

export function JobField({ value, hint, className, side = 'bottom', autoFocus, onChange }: Props) {
  const text = useText()
  const { catalog } = useSalaries()
  const [typed, setTyped] = useState<string | null>(null)
  const [marked, setMarked] = useState('')
  const query = plain(typed ?? '')
  const { rank, near } = rankOf(catalog, query)
  const people = Map.groupBy(catalog.salaries, (salary) => salary.job)
  const found = catalog.jobs
    .map((job, place) => ({ ...job, fit: rank(place), count: people.get(place)?.length ?? 0 }))
    .filter((job) => job.fit <= near)
    .sort((a, b) => a.fit - b.fit || b.count - a.count)
    .slice(0, SHOWN)

  const choose = (apply: () => void) => {
    apply()
    setTyped(null)
  }

  const active = found.some((job) => job.key === marked) ? marked : (found[0]?.key ?? '')

  const leave = () => {
    const same = catalog.jobs.find((job) => plain(job.label) === query)
    if (same) onChange(same)
    else if (typed === '') onChange(null)
    setTyped(null)
  }

  return (
    <Popover open={query !== ''}>
      <Command
        shouldFilter={false}
        value={active}
        onValueChange={setMarked}
        className="h-auto w-full overflow-visible rounded-none bg-transparent text-inherit"
      >
        <PopoverAnchor asChild>
          <CommandPrimitive.Input
            autoFocus={autoFocus}
            value={typed ?? value}
            placeholder={hint}
            onBlur={leave}
            onValueChange={(next) => {
              setTyped(next)
              setMarked('')
            }}
            className={cn('w-full min-w-0 truncate bg-transparent outline-none placeholder:text-muted-foreground', className)}
          />
        </PopoverAnchor>
        <PopoverContent
          side={side}
          align="start"
          sideOffset={10}
          avoidCollisions={false}
          onOpenAutoFocus={(event) => event.preventDefault()}
          onPointerDown={(event) => event.preventDefault()}
          className="w-(--radix-popover-trigger-width) min-w-56 p-1"
        >
          <CommandList className="max-h-none">
            <CommandEmpty className="px-2 py-1.5 text-left text-sm text-muted-foreground">{text.noJob}</CommandEmpty>
            {found.map((job) => (
              <CommandItem key={job.key} value={job.key} onSelect={() => choose(() => onChange(job))}>
                <span className="truncate">
                  {job.label} <span className="text-muted-foreground">{job.other}</span>
                </span>
                <span className="ml-auto text-muted-foreground tabular-nums">{job.count || ''}</span>
              </CommandItem>
            ))}
          </CommandList>
        </PopoverContent>
      </Command>
    </Popover>
  )
}
