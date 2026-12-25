import { AnimatePresence } from 'motion/react'
import * as motion from 'motion/react-m'
import { IconButton, useLively } from '@/components/lively'
import { Input } from '@/components/ui/input'
import { SearchIcon } from '@/components/ui/search'
import { XIcon } from '@/components/ui/x'
import { useSalaries } from '@/data/store'
import { cn } from '@/lib/utils'
import { useText } from '@/strings/language'

const PHONE = 1024

export function SearchField({ className }: { className?: string }) {
  const text = useText()
  const { filters, change } = useSalaries()
  const { ref, play } = useLively()
  const search = (query: string) => change({ query, job: null })
  return (
    <label {...play} className={cn('flex h-12 items-center gap-3 px-4', className)}>
      <SearchIcon ref={ref} size={18} className="shrink-0 text-muted-foreground" />
      <Input
        aria-label={text.searchHint}
        autoComplete="off"
        spellCheck={false}
        value={filters.query}
        placeholder={text.searchHint}
        enterKeyHint="search"
        onFocus={(event) => {
          if (innerWidth < PHONE) event.target.closest('[data-search]')?.scrollIntoView({ behavior: 'smooth' })
        }}
        onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
        onChange={(event) => search(event.target.value)}
        className="h-full border-0 bg-transparent px-0 text-base shadow-none focus-visible:ring-0 md:text-base dark:bg-transparent"
      />
      <AnimatePresence initial={false}>
        {filters.query && (
          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.15 }}
          >
            <IconButton type="button" variant="ghost" size="icon" icon={XIcon} title={text.clear} className="-mr-2 size-10" onClick={() => search('')} />
          </motion.span>
        )}
      </AnimatePresence>
    </label>
  )
}
