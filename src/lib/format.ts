import type { Period } from '@/data/address'
import { type Currency, KRONA } from '@/data/types'
import type { Language } from '@/strings'

const LOCALES = { sv: 'sv-SE', en: 'en-US' }

const by = <T>(make: (locale: string) => T): Record<Language, T> => ({ sv: make(LOCALES.sv), en: make(LOCALES.en) })
const whole = by((locale) => new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }))
const oneDecimal = by((locale) => new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }))
const decimals = by((locale) => [0, 1, 2].map((digits) => new Intl.NumberFormat(locale, { maximumFractionDigits: digits })))
const months = by((locale) => new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric' }))

const plainSpace = (value: string) => value.replace(/\s/g, '\u00a0')

const SHARED_SIGNS: Record<Currency, string> = { SEK: 'kr', EUR: '€', USD: '$', ILS: '₪', XAF: 'FCFA', XOF: 'FCFA', XPF: 'CFPF' }
const ENGLISH_SIGNS: Record<Currency, string> = {
  AUD: 'A$',
  BRL: 'R$',
  CAD: 'CA$',
  CNY: 'CN¥',
  GBP: '£',
  HKD: 'HK$',
  INR: '₹',
  JPY: '¥',
  KRW: '₩',
  MXN: 'MX$',
  NZD: 'NZ$',
  PHP: '₱',
  TWD: 'NT$',
  VND: '₫',
  XCD: 'EC$',
}

export const signOf = (language: Language, currency: Currency) => (language === 'en' && ENGLISH_SIGNS[currency]) || SHARED_SIGNS[currency] || currency

const THOUSAND = 1_000
const MILLION = 1_000_000
const BILLION = 1_000_000_000
const TYPICAL_PAY = 40_000
const MONTHS = 12
const WEAK = 5

const SCALES = [
  { size: BILLION, sv: 'md', en: 'B', short: { sv: 'md', en: 'B' } },
  { size: MILLION, sv: 'mn', en: 'M', short: { sv: 'M', en: 'M' } },
]

const stepFor = (rate: number, value: number) => {
  if (rate === 1) return 100
  if (value < 100) return 1
  if (value < 10_000) return 10
  if (value < 100_000 || rate < WEAK) return 100
  return 10 ** (Math.floor(Math.log10(value)) - 2)
}

export const rounded = (rate: number, value: number) => {
  const step = stepFor(rate, value)
  return Math.round(value / step) * step
}

export function moneyIn(language: Language, currency: Currency, rate: number, period: Period, sign = signOf(language, currency)) {
  const signFirst = language === 'en' && currency !== KRONA
  const gap = /[A-Z]$/.test(sign) ? '\u00a0' : ''
  const typical = TYPICAL_PAY * rate * (period === 'year' ? MONTHS : 1)
  const scale = SCALES.find(({ size }) => typical >= size)

  const scaled = (value: number, size: number, digits: number) => decimals[language][digits].format(value / size)
  const digitsFor = (value: number) => (value >= 100 ? 0 : value >= 10 ? 1 : 2)

  const amount = (value: number) => {
    if (!scale) return plainSpace(whole[language].format(rounded(rate, value)))
    return scaled(value, scale.size, digitsFor(value / scale.size)) + (language === 'sv' ? '\u00a0' : '') + scale[language]
  }
  const full = (value: number) => (signFirst ? sign + gap + amount(value) : `${amount(value)}\u00a0${sign}`)
  const short = (value: number) => {
    if (scale) return scaled(value, scale.size, value / scale.size >= 10 ? 0 : 1) + scale.short[language]
    if (rate === 1 || value >= 10 * THOUSAND) return `${whole[language].format(Math.round(value / THOUSAND))}k`
    return `${oneDecimal[language].format(value / THOUSAND)}k`
  }
  return { sign, amount, full, short, first: signFirst ? full : amount }
}

export const tenth = (value: number, language: Language) => oneDecimal[language].format(value)
export const digits = (value: string) => Number(value.replace(/\D/g, '')) || 0
export const grouped = (value: number, language: Language) => (value ? whole[language].format(value) : '')
export const day = (date: string, language: Language) => (date.length > 4 ? months[language].format(new Date(`${date}-01T12:00`)) : date)
