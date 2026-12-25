const MONTHS = 12
const BASE = 59_200
const LOCAL_RATE = 0.3238 + 0.00292
const STATE_RATE = 0.2
const STATE_FROM = 643_000
const PUBLIC_SERVICE_RATE = 0.01
const PUBLIC_SERVICE_MOST = 1_184

const roundUp = (value: number) => Math.ceil(value / 100) * 100

const allowance = (income: number) => {
  const share = income / BASE
  if (share <= 0.99) return 0.423
  if (share <= 2.72) return 0.423 + 0.2 * (share - 0.99)
  if (share <= 3.11) return 0.77
  if (share <= 7.88) return 0.77 - 0.1 * (share - 3.11)
  return 0.293
}

const workCredit = (income: number) => {
  const share = income / BASE
  if (share <= 0.91) return share
  if (share <= 3.24) return 0.91 + 0.3874 * (share - 0.91)
  if (share <= 8.08) return 1.813 + 0.251 * (share - 3.24)
  return 3.027
}

export function taxOf(month: number, localRate = LOCAL_RATE) {
  const income = Math.floor((month * MONTHS) / 100) * 100
  const free = Math.min(income, roundUp(allowance(income) * BASE))
  const taxed = income - free
  const local = taxed * localRate
  const credit = Math.min(local, Math.max(0, workCredit(income) * BASE - free) * localRate)
  const state = Math.max(0, taxed - STATE_FROM) * STATE_RATE
  const publicService = Math.min(PUBLIC_SERVICE_MOST, taxed * PUBLIC_SERVICE_RATE)
  return Math.round((local - credit + state + publicService) / MONTHS)
}
