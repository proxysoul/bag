import { Command as CommandPrimitive } from 'cmdk'
import { Check } from 'lucide-react'
import { useState } from 'react'
import { Command, CommandEmpty, CommandItem, CommandList } from '@/components/ui/command'
import countries from '@/data/countries.json'
import { plain } from '@/data/search'
import { useSalaries } from '@/data/store'
import { type Currency, KRONA } from '@/data/types'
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

function fitOf({ key, names, places }: (typeof entries)[number], query: string) {
  if (key.startsWith(query)) return 0
  if (places.some((place) => place.startsWith(query))) return 1
  if (names.some((name) => name.startsWith(query))) return 2
  const known = [key, ...names, ...places].join(' ')
  return query.split(' ').every((word) => known.includes(word)) ? 3 : NONE
}

export default function CurrencyList({ onPick }: { onPick: (code: Currency) => void }) {
  const text = useText()
  const { catalog, currency, home } = useSalaries()
  const [typed, setTyped] = useState('')
  const query = plain(typed)
  const common = [...new Set([KRONA, 'EUR', 'USD', home])]
  const placeOf = (code: Currency) => (query || !common.includes(code) ? common.length : common.indexOf(code))
  const found = entries
    .map((entry) => ({ code: entry.code, name: nameOf(text.code, entry.code), fit: fitOf(entry, query) }))
    .filter(({ code, fit }) => fit < NONE && code in catalog.rates)
    .sort((a, b) => a.fit - b.fit || placeOf(a.code) - placeOf(b.code) || a.name.localeCompare(b.name, text.code))

  return (
    <Command shouldFilter={false}>
      <CommandPrimitive.Input
        autoFocus
        value={typed}
        onValueChange={setTyped}
        placeholder={text.searchCurrency}
        className="h-10 w-full shrink-0 border-b bg-transparent px-2 text-base outline-none placeholder:text-muted-foreground md:text-sm"
      />
      <CommandList className="max-h-none flex-1 pt-1">
        <CommandEmpty className="px-2 py-1.5 text-left text-sm text-muted-foreground">{text.nothing}</CommandEmpty>
        {found.map(({ code, name }) => (
          <CommandItem key={code} value={code} onSelect={() => onPick(code)} className="min-h-9">
            <span className="truncate">{name}</span>
            {code === currency && <Check />}
            <span className="ml-auto text-muted-foreground">{code}</span>
          </CommandItem>
        ))}
      </CommandList>
    </Command>
  )
}
