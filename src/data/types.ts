export type Choice = { key: string; label: string }
export type Job = Choice & { other: string | null; field: string }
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
  job: number | null
  year: number
  middle: number
  lower: number | null
  upper: number | null
  line: number[]
}

export type Currency = string
export type Rates = Record<Currency, number>

export const KRONA: Currency = 'SEK'

type Source = { name: string; url: string }

export type AddedRow = [job: string, region: string | null, years: number | null, amount: number, month: string]

export type Wire = {
  jobs: (Choice & { english: string | null; field: string })[]
  fields: Choice[]
  regions: Choice[]
  rows: [person: number, job: number, region: number, years: number | null, amount: number, date: string, latest: 0 | 1][]
  official: [job: number, year: number, p10: number | null, lower: number | null, middle: number, upper: number | null, p90: number | null][]
  source: Source | null
  rates: Rates
  home: Currency
  stars: number | null
  added: AddedRow[] | null
}

export type Catalog = Omit<Wire, 'rows' | 'official' | 'jobs' | 'added' | 'home'> & { jobs: Job[]; salaries: Salary[]; official: Official[] }

export const ALL_JOBS = -1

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
