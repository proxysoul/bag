import type { OfficialGroup } from '@db/schema'
import { createContext, type ReactNode, use, useEffect, useState } from 'react'
import { moneyIn, rounded } from '@/lib/format'
import { useLanguage } from '@/strings/language'
import { type Period, readAddress, type Tax, writeAddress } from './address'
import { answerOf, converter, rateOf } from './answer'
import { catalogOf, filtersOf, withAdded } from './catalog'
import { yearsIn } from './stats'
import { type AddedRow, ALL_JOBS, type Currency, type Filters, KRONA, MOST_PAY, type NewSalary, type Wire } from './types'

export type Sent = 'saved' | 'busy' | 'failed'

const TOO_MANY = 429
const PICKED = 'currency'

const loadDetail = (code: string) =>
  fetch(`/api/official/${code}`)
    .then((response) => (response.ok ? (response.json() as Promise<OfficialGroup>) : null))
    .catch(() => null)

const loadAdded = () =>
  fetch('/api/added')
    .then((response) => (response.ok ? (response.json() as Promise<AddedRow[]>) : null))
    .catch(() => null)

function useStore(wire: Wire, href: string) {
  const { text, prefix } = useLanguage()
  const base = catalogOf(wire, text)
  const [first] = useState(() => readAddress(href, base, wire.home))
  const [added, setAdded] = useState(wire.added)
  const [showAdded, setShowAdded] = useState(first.added)
  const catalog = showAdded && added ? withAdded(base, added) : base
  const [typed, setTyped] = useState(first.filters)
  const [period, setPeriod] = useState<Period>(first.period)
  const [tax, setTax] = useState<Tax>(first.tax)
  const [currency, setCurrency] = useState(first.currency)
  const [typedPay, setTypedPay] = useState<{ amount: number; currency: Currency } | null>(null)
  const [friend, setFriend] = useState(first.pay)
  const [details, setDetails] = useState<Record<string, OfficialGroup>>(wire.detail ? { [wire.detail.ssyk]: wire.detail } : {})
  const [lastCode, setLastCode] = useState(wire.detail?.ssyk ?? ALL_JOBS)
  const [newest, setNewest] = useState<number | null>(null)

  const filters: Filters = typed.job ? { ...typed, query: catalog.jobs.find((job) => job.key === typed.job)?.label ?? '' } : typed
  const answer = answerOf(catalog, filters, text, (code) => details[code] ?? null)
  const code = answer.group?.code ?? null
  const { index, only, salaries, label, pay } = answer
  const rate = rateOf(catalog.rates, currency)
  const money = moneyIn(text.code, currency, rate, period)
  const yours = typedPay && typedPay.amount / rateOf(catalog.rates, typedPay.currency)
  const marked = yours ?? friend
  const isFriend = yours === null && friend !== null
  const view = { filters, period, tax, also: [], added: showAdded }
  const isPlain = currency === KRONA && wire.home === KRONA
  const address = writeAddress({ ...view, currency: isPlain ? null : currency, pay: isFriend ? friend : null }, only, prefix)
  const title = answer.searched && pay ? text.pageTitle(label, moneyIn(text.code, currency, rate, 'month').full(pay * rate)) : text.title

  useEffect(() => {
    history.replaceState(null, '', address)
    document.title = title
  }, [address, title])

  const isMissing = code !== null && !(code in details)
  useEffect(() => {
    if (!code || !isMissing) return
    let wanted = true
    loadDetail(code).then((detail) => {
      if (!detail) return
      setDetails((now) => ({ ...now, [code]: detail }))
      if (wanted) setLastCode(code)
    })
    return () => {
      wanted = false
    }
  }, [code, isMissing])

  const change = (next: Partial<Filters>) => setTyped((now) => ({ ...now, ...next }))

  async function toggleAdded(next: boolean) {
    setShowAdded(next)
    if (next && !added) setAdded(await loadAdded())
  }

  async function add(entry: NewSalary): Promise<Sent> {
    const before = added ?? (await loadAdded()) ?? []
    const response = await fetch('/api/salaries', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(entry),
    }).catch(() => null)
    if (!response?.ok) return response?.status === TOO_MANY ? 'busy' : 'failed'
    setNewest(base.salaries.length + before.length)
    setAdded([...before, [entry.job, entry.region, entry.years, entry.amount, new Date().toISOString().slice(0, 7)]])
    setShowAdded(true)
    setTyped(filtersOf({ job: entry.job }, catalog))
    setTypedPay({ amount: entry.amount, currency: KRONA })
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
    home: wire.home,
    pickCurrency: (next: Currency) => {
      localStorage.setItem(PICKED, next)
      setCurrency(next)
    },
    money,
    mostPay: Math.round(MOST_PAY * rate),
    yours: yours && (typedPay.currency === currency ? typedPay.amount : rounded(rate, yours * rate)),
    setYours: (value: number | null) => {
      setTypedPay(value === null ? null : { amount: value, currency })
      setFriend(null)
    },
    marked,
    isFriend,
    rank: marked === null ? null : answer.rankOf(marked),
    detail: code ? (details[code] ?? details[lastCode] ?? null) : null,
    isLoading: isMissing,
    shareAddress: (withPay: boolean, also: Currency[]) => writeAddress({ ...view, currency, also, pay: withPay ? yours : null }, only, text.code),
    title,
    add,
    showAdded,
    toggleAdded,
    addedCount: added?.length ?? null,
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
