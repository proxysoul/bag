import { jobKey } from '../db/rows.ts'
import type { Field, Region } from '../db/schema.ts'

const JOBS: [title: string, field: Field, start: number, growth: number][] = [
  ['Nurse', 'healthcare', 33_000, 620],
  ['Software developer', 'it', 38_000, 1_500],
  ['Electrician', 'construction', 31_000, 520],
  ['Teacher', 'education', 34_000, 480],
  ['Project manager', 'management', 41_000, 1_300],
  ['Accountant', 'finance', 34_000, 1_000],
  ['Warehouse worker', 'transport', 28_000, 260],
  ['Mechanical engineer', 'engineering', 37_000, 1_050],
]
const PLACES: Region[] = ['stockholm', 'vastra_gotaland', 'skane', 'uppsala', 'ostergotland']

export const sampleRows = () =>
  Array.from({ length: 64 }, (_, index) => {
    const [title, field, start, growth] = JOBS[(index * 5) % JOBS.length]
    const years = (index * 7) % 27
    return {
      id: `sample-${index}`,
      source: 'reddit' as const,
      posted_month: '2026-12',
      monthly_sek: Math.round((start + growth * Math.min(years, 18) + Math.sin(index * 2.4) * 3_200) / 100) * 100,
      job_key: jobKey(title),
      job_title: title,
      field,
      region: PLACES[(index * 3) % PLACES.length],
      years_experience: years,
    }
  })
