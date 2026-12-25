import type { Language } from '@/strings'

const whole = new Intl.NumberFormat('sv-SE', { maximumFractionDigits: 0 })

const plainSpace = (value: string) => value.replace(/\s/g, '\u00a0')

export const amount = (value: number) => plainSpace(whole.format(Math.round(value / 100) * 100))
export const kronor = (value: number) => `${amount(value)} kr`
const oneDecimal = new Intl.NumberFormat('sv-SE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

export const tenth = (value: number) => oneDecimal.format(value)
export const thousands = (value: number) => `${whole.format(Math.round(value / 1_000))}k`
export const digits = (value: string) => Number(value.replace(/\D/g, '')) || 0
export const grouped = (value: number) => (value ? whole.format(value) : '')

const monthNames = (language: Language) => new Intl.DateTimeFormat(language, { month: 'short', year: 'numeric' })
const months = { sv: monthNames('sv'), en: monthNames('en') }

export const day = (date: string, language: Language) => (date.length > 4 ? months[language].format(new Date(`${date}-01T12:00`)) : date)
