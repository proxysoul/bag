import type { Currency } from '@/data/types'
import type { Language } from '@/strings'

const LOCALES = { sv: 'sv-SE', en: 'en-US' }
export const SIGNS: Record<Currency, string> = { kr: 'kr', eur: '€', usd: '$' }

const by = <T>(make: (locale: string) => T): Record<Language, T> => ({ sv: make(LOCALES.sv), en: make(LOCALES.en) })
const whole = by((locale) => new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }))
const oneDecimal = by((locale) => new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }))
const months = by((locale) => new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric' }))

const SMALL = 10_000
const plainSpace = (value: string) => value.replace(/\s/g, '\u00a0')
const stepFor = (currency: Currency, value: number) => (currency === 'kr' || value >= SMALL ? 100 : 10)

export const rounded = (currency: Currency, value: number) => {
  const step = stepFor(currency, value)
  return Math.round(value / step) * step
}

export function moneyIn(language: Language, currency: Currency) {
  const sign = SIGNS[currency]
  const signFirst = language === 'en' && currency !== 'kr'
  const amount = (value: number) => plainSpace(whole[language].format(rounded(currency, value)))
  const full = (value: number) => (signFirst ? sign + amount(value) : `${amount(value)} ${sign}`)
  const short = (value: number) =>
    `${currency === 'kr' || value >= SMALL ? whole[language].format(Math.round(value / 1_000)) : oneDecimal[language].format(value / 1_000)}k`
  const first = signFirst ? full : amount
  return { sign, amount, full, short, first }
}

export const tenth = (value: number, language: Language) => oneDecimal[language].format(value)
export const digits = (value: string) => Number(value.replace(/\D/g, '')) || 0
export const grouped = (value: number, language: Language) => (value ? whole[language].format(value) : '')
export const day = (date: string, language: Language) => (date.length > 4 ? months[language].format(new Date(`${date}-01T12:00`)) : date)
