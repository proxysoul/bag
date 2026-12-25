import type { SalarySubmission } from '@db/schema'

export type Choice = { key: string; label: string }
export type Job = Choice & { field: string }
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

export type Wire = {
  sample: boolean
  jobs: Job[]
  fields: Choice[]
  regions: Choice[]
  rows: [person: number, job: number, region: number, years: number | null, amount: number, date: string, latest: 0 | 1][]
}

export type Catalog = Omit<Wire, 'rows'> & { salaries: Salary[] }

export type Filters = {
  query: string
  job: string | null
  field: string | null
  region: string | null
  band: Band | null
  year: number | null
}

export type NewSalary = Pick<SalarySubmission, 'job_title' | 'field' | 'region' | 'years_experience' | 'amount'>
