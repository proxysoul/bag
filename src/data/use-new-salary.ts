import { useState } from 'react'
import { jobKey } from '@db/rows'
import type { Field, Region } from '@db/schema'
import { useSalaries } from './store'

const EMPTY = {
  title: '',
  field: null as string | null,
  region: null as string | null,
  years: null as number | null,
  amount: null as number | null,
}

const LEAST = 1_000

export type Draft = typeof EMPTY

export function useNewSalary() {
  const { catalog, add } = useSalaries()
  const [draft, setDraft] = useState(EMPTY)
  const [state, setState] = useState<'open' | 'sending' | 'failed' | 'added'>('open')

  const set = (next: Partial<Draft>) => {
    setState('open')
    setDraft((now) => ({ ...now, ...next }))
  }
  const setTitle = (title: string) =>
    set({ title, field: catalog.jobs.find((job) => job.key === jobKey(title))?.field ?? null })

  const { title, field, region, years, amount } = draft
  const ready = title.length > 1 && field !== null && region !== null && years !== null && amount !== null && amount >= LEAST

  async function send() {
    if (!ready || state === 'sending') return false
    setState('sending')
    const saved = await add({ job_title: title, field: field as Field, region: region as Region, years_experience: years, amount })
    setState(saved ? 'added' : 'failed')
    if (saved) setDraft(EMPTY)
    return saved
  }

  return { draft, set, setTitle, ready, state, send }
}
