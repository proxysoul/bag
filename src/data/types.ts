import type { OfficialGroup } from '@db/schema'

export type Choice = { key: string; label: string }
export type Job = Choice & { other: string | null; field: string; group: number | null }
export type Band = 'b0' | 'b3' | 'b6' | 'b11' | 'b21'

export type Salary = {
  id: number
  person: number
  job: number
  region: number
  years: number | null
  amount: number
  date: string
  year: number
  latest: boolean
}

export type Official = {
  year: number
  middle: number
  lower: number | null
  upper: number | null
  points: [share: number, pay: number][]
}

export type Group = { code: string; employees: number | null; years: Official[] }

export type Currency = string
export type Rates = Record<Currency, number>

export const KRONA: Currency = 'SEK'

export type AddedRow = [job: string, region: string | null, years: number | null, amount: number, month: string]

export type Wire = {
  jobs: (Choice & { english: string | null; field: string; group: number | null })[]
  fields: Choice[]
  regions: Choice[]
  rows: [person: number, job: number, region: number, years: number | null, amount: number, date: string, latest: 0 | 1][]
  groups: [code: string, employees: number | null, years: OfficialGroup['years']][]
  detail: OfficialGroup | null
  rates: Rates
  home: Currency
  stars: number | null
  added: AddedRow[] | null
}

export type Catalog = Omit<Wire, 'rows' | 'groups' | 'detail' | 'jobs' | 'added' | 'home'> & { jobs: Job[]; salaries: Salary[]; groups: Group[] }

export const ALL_JOBS = '0000'

export type Filters = {
  query: string
  job: string | null
  field: string | null
  region: string | null
  band: Band | null
  year: number | null
}

export type NewSalary = { job: string; region: string; years: number; amount: number }

export const OTHER_JOB = 'annat-'

export const LEAST_PAY = 1_000
export const MOST_PAY = 999_999
export const MOST_YEARS = 60
