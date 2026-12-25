import { useVirtualizer } from '@tanstack/react-virtual'
import { Check } from 'lucide-react'
import { type KeyboardEvent, useRef, useState } from 'react'
import { Input } from '@/components/ui/input'
import countries from '@/data/countries.json'
import { plain } from '@/data/search'
import { useSalaries } from '@/data/store'
import { type Currency, KRONA } from '@/data/types'
import { cn } from '@/lib/utils'
import type { Language } from '@/strings'
import { useText } from '@/strings/language'

const namesIn = (language: Language) => ({
  currency: new Intl.DisplayNames(language, { type: 'currency' }),
  region: new Intl.DisplayNames(language, { type: 'region' }),
})
const names = { sv: namesIn('sv'), en: namesIn('en') }
const spoken = Object.values(names)
const nameOf = (language: Language, code: Currency) => {
  const name = names[language].currency.of(code) ?? code
  return name.charAt(0).toUpperCase() + name.slice(1)
}

const entries = [...Map.groupBy(Object.entries(countries), ([, code]) => code)].map(([code, places]) => ({
  code,
  key: plain(code),
  names: spoken.map(({ currency }) => plain(currency.of(code) ?? '')),
  places: places.flatMap(([place]) => spoken.map(({ region }) => plain(region.of(place) ?? ''))),
}))

const NONE = 9
const ROW = 36

function fitOf({ key, names, places }: (typeof entries)[number], query: string) {
  if (key.startsWith(query)) return 0
  if (places.some((place) => place.startsWith(query))) return 1
  if (names.some((name) => name.startsWith(query))) return 2
  const known = [key, ...names, ...places].join(' ')
  return query.split(' ').every((word) => known.includes(word)) ? 3 : NONE
}

type Props = { picked: Currency[]; without?: Currency; onPick: (code: Currency) => void }

export default function CurrencyList({ picked, without, onPick }: Props) {
  'use no memo'
  const text = useText()
  const { catalog, home } = useSalaries()
  const [typed, setTyped] = useState('')
  const [marked, setMarked] = useState(0)
  const box = useRef<HTMLDivElement>(null)
  const query = plain(typed)
  const common = [...new Set([KRONA, 'EUR', 'USD', home])]
  const placeOf = (code: Currency) => (query || !common.includes(code) ? common.length : common.indexOf(code))
  const found = entries
    .map((entry) => ({ code: entry.code, name: nameOf(text.code, entry.code), fit: fitOf(entry, query) }))
    .filter(({ code, fit }) => fit < NONE && code in catalog.rates && code !== without)
    .sort((a, b) => a.fit - b.fit || placeOf(a.code) - placeOf(b.code) || a.name.localeCompare(b.name, text.code))
  const virtual = useVirtualizer({
    count: found.length,
    getScrollElement: () => box.current,
    estimateSize: () => ROW,
    getItemKey: (place) => found[place].code,
    overscan: 4,
  })

  const mark = (place: number) => {
    const next = Math.max(0, Math.min(found.length - 1, place))
    setMarked(next)
    virtual.scrollToIndex(next)
  }

  const press = (event: KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return
    if (event.key === 'ArrowDown') mark(marked + 1)
    else if (event.key === 'ArrowUp') mark(marked - 1)
    else if (event.key === 'Enter' && found[marked]) onPick(found[marked].code)
    else return
    event.preventDefault()
  }

  return (
    <div className="flex h-full flex-col">
      <Input
        autoFocus
        autoComplete="off"
        spellCheck={false}
        aria-label={text.searchCurrency}
        value={typed}
        placeholder={text.searchCurrency}
        onKeyDown={press}
        onChange={(event) => {
          setTyped(event.target.value)
          setMarked(0)
          box.current?.scrollTo({ top: 0 })
        }}
        className="h-10 shrink-0 rounded-none border-0 border-b bg-transparent px-2 text-base shadow-none focus-visible:ring-0 md:text-sm dark:bg-transparent"
      />
      <div ref={box} className="mt-1 min-h-0 flex-1 overflow-y-auto [scrollbar-width:thin]">
        <ul className="relative" style={{ height: virtual.getTotalSize() }}>
          {virtual.getVirtualItems().map(({ key, index, start }) => {
            const { code, name } = found[index]
            return (
              <li key={key} className="absolute inset-x-0 top-0" style={{ height: ROW, transform: `translateY(${start}px)` }}>
                <button
                  type="button"
                  tabIndex={-1}
                  onPointerMove={() => setMarked(index)}
                  onClick={() => onPick(code)}
                  className={cn('flex size-full items-center gap-2 rounded-sm px-2 text-left text-sm', index === marked && 'bg-accent')}
                >
                  <span className="truncate">{name}</span>
                  {picked.includes(code) && <Check className="size-4 shrink-0 text-muted-foreground" />}
                  <span className="ml-auto text-muted-foreground">{code}</span>
                </button>
              </li>
            )
          })}
        </ul>
        {!found.length && <p className="px-2 py-1.5 text-sm text-muted-foreground">{text.nothing}</p>}
      </div>
    </div>
  )
}
