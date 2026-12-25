import { createContext, type ReactNode, use, useEffect, useState } from 'react'
import { moneyIn, rounded } from '@/lib/format'
import { useLanguage } from '@/strings/language'
import { type Period, readAddress, type Tax, writeAddress } from './address'
import { answerOf, converter, rateOf } from './answer'
import { catalogOf, filtersOf } from './catalog'
import { shareBelow, yearsIn } from './stats'
import type { Catalog, Currency, Filters, NewSalary, Salary, Wire } from './types'

export type Sent = 'saved' | 'busy' | 'failed'

const TOO_MANY = 429

function newSalary(catalog: Catalog, entry: NewSalary): Salary {
  const date = new Date().toISOString().slice(0, 7)
  return {
    id: catalog.salaries.length,
    person: catalog.salaries.length,
    job: catalog.jobs.findIndex((job) => job.key === entry.job),
    region: catalog.regions.findIndex((region) => region.key === entry.region),
    years: entry.years,
    amount: entry.amount,
    date,
    year: Number(date.slice(0, 4)),
    latest: true,
  }
}

function useStore(wire: Wire, href: string) {
  const { text, prefix } = useLanguage()
  const base = catalogOf(wire, text)
  const [added, setAdded] = useState<Salary[]>([])
  const catalog: Catalog = { ...base, salaries: [...base.salaries, ...added] }
  const [first] = useState(() => readAddress(href, catalog))
  const [typed, setTyped] = useState(first.filters)
  const [period, setPeriod] = useState<Period>(first.period)
  const [tax, setTax] = useState<Tax>(first.tax)
  const [currency, setCurrency] = useState<Currency>(first.currency)
  const [typedPay, setTypedPay] = useState<{ amount: number; currency: Currency } | null>(null)
  const [friend, setFriend] = useState(first.pay)
  const [newest, setNewest] = useState<number | null>(null)

  const filters: Filters = typed.job ? { ...typed, query: catalog.jobs.find((job) => job.key === typed.job)?.label ?? '' } : typed
  const answer = answerOf(catalog, filters, text)
  const { index, only, salaries, crowd, label, pay } = answer
  const rate = rateOf(catalog.rates, currency)
  const money = moneyIn(text.code, currency)
  const yours = typedPay && typedPay.amount / rateOf(catalog.rates, typedPay.currency)
  const marked = yours ?? friend
  const isFriend = yours === null && friend !== null
  const view = { filters, period, tax, currency }
  const address = writeAddress({ ...view, pay: isFriend ? friend : null }, only, prefix)
  const title = answer.searched && pay ? text.pageTitle(label, money.full(pay * rate)) : text.title

  useEffect(() => {
    history.replaceState(null, '', address)
    document.title = title
  }, [address, title])

  const change = (next: Partial<Filters>) => setTyped((now) => ({ ...now, ...next }))

  async function add(entry: NewSalary): Promise<Sent> {
    const response = await fetch('/api/salaries', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(entry),
    }).catch(() => null)
    if (!response?.ok) return response?.status === TOO_MANY ? 'busy' : 'failed'
    setNewest(catalog.salaries.length)
    setAdded((now) => [...now, newSalary(catalog, entry)])
    setTyped(filtersOf({ job: entry.job }, catalog))
    setTypedPay({ amount: entry.amount, currency: 'kr' })
    return 'saved'
  }

  return {
    ...converter(period, tax, rate),
    catalog,
    index,
    years: yearsIn(catalog.salaries),
    filters,
    change,
    salaries,
    answer,
    period,
    setPeriod,
    tax,
    setTax,
    currency,
    setCurrency,
    money,
    yours: yours && (typedPay.currency === currency ? typedPay.amount : rounded(currency, yours * rate)),
    setYours: (value: number | null) => {
      setTypedPay(value === null ? null : { amount: value, currency })
      setFriend(null)
    },
    marked,
    isFriend,
    share: marked === null ? null : shareBelow(crowd.salaries, marked),
    shareAddress: (withPay: boolean) => writeAddress({ ...view, pay: withPay ? yours : null }, only, text.code),
    title,
    add,
    newest,
  }
}

const Store = createContext<ReturnType<typeof useStore> | null>(null)

export function SalaryProvider({ wire, href, children }: { wire: Wire; href: string; children: ReactNode }) {
  return <Store value={useStore(wire, href)}>{children}</Store>
}

export function useSalaries() {
  const store = use(Store)
  if (!store) throw new Error('useSalaries needs SalaryProvider')
  return store
}
