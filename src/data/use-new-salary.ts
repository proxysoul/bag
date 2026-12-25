import { useState } from 'react'
import { type Sent, useSalaries } from './store'
import { LEAST_PAY, type NewSalary } from './types'

type Draft = { [Key in keyof NewSalary]: NewSalary[Key] | null }

const EMPTY: Draft = { job: null, region: null, years: null, amount: null }

const isFull = (draft: Draft): draft is NewSalary =>
  draft.job !== null && draft.region !== null && draft.years !== null && draft.amount !== null && draft.amount >= LEAST_PAY

export function useNewSalary() {
  const { add } = useSalaries()
  const [draft, setDraft] = useState(EMPTY)
  const [state, setState] = useState<'open' | 'sending' | Sent>('open')

  const set = (next: Partial<Draft>) => {
    setState('open')
    setDraft((now) => ({ ...now, ...next }))
  }

  async function send() {
    if (!isFull(draft) || state === 'sending') return false
    setState('sending')
    const sent = await add(draft)
    setState(sent)
    return sent === 'saved'
  }

  return { draft, set, ready: isFull(draft), state, send }
}
