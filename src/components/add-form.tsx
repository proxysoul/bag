import { type FormEvent, type ReactNode, useState } from 'react'
import { JobField } from '@/components/job-field'
import { IconButton } from '@/components/lively'
import { NumberField } from '@/components/number-field'
import { Pick } from '@/components/pick'
import { CheckIcon } from '@/components/ui/check'
import { XIcon } from '@/components/ui/x'
import { useSalaries } from '@/data/store'
import { KRONA, MOST_PAY, MOST_YEARS } from '@/data/types'
import { useNewSalary } from '@/data/use-new-salary'
import { useText } from '@/strings/language'

const box =
  'h-11 w-full rounded-md border bg-card px-3 text-base transition-colors focus:border-foreground focus-visible:border-foreground data-[size=default]:h-11 md:text-sm dark:bg-card dark:hover:bg-card'

const Cell = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="grid min-w-0 gap-1.5">
    <span className="truncate text-xs text-muted-foreground">{label}</span>
    {children}
  </div>
)

type Props = { onClose: () => void; onAdded: () => void }

export function AddForm({ onClose, onAdded }: Props) {
  const text = useText()
  const { catalog, currency } = useSalaries()
  const { draft, set, ready, state, send } = useNewSalary()

  const [kind, setKind] = useState<string | null>(null)
  const job = catalog.jobs.find((entry) => entry.key === draft.job)
  const field = job?.field ?? kind

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (await send()) onAdded()
  }

  return (
    <form onSubmit={submit} className="grid items-end gap-4 sm:grid-cols-2 sm:[&>:nth-child(n+5)]:col-span-2">
      <Cell label={text.field}>
        <Pick
          className={box}
          name={text.field}
          value={field}
          any={text.anyJobField}
          options={catalog.fields}
          onChange={(next) => {
            setKind(next)
            if (job && job.field !== next) set({ job: null })
          }}
        />
      </Cell>
      <Cell label={text.job}>
        <JobField className={box} hint="" field={field} value={job?.label ?? ''} onChange={(job) => set({ job: job?.key ?? null })} />
      </Cell>
      <Cell label={text.region}>
        <Pick className={box} name={text.region} value={draft.region} options={catalog.regions} onChange={(region) => set({ region })} />
      </Cell>
      <Cell label={text.addYears}>
        <NumberField className={box} most={MOST_YEARS} value={draft.years} onChange={(years) => set({ years })} />
      </Cell>
      <Cell label={currency === KRONA ? text.addPay : `${text.addPay}, kr`}>
        <NumberField className={box} most={MOST_PAY} value={draft.amount} onChange={(amount) => set({ amount })} />
      </Cell>
      <p className="h-5 text-sm text-mark">{state === 'busy' ? text.busy : state === 'failed' && text.failed}</p>
      <div className="flex gap-2">
        <IconButton type="submit" icon={CheckIcon} disabled={!ready || state === 'sending'} className="h-11 flex-1">
          {text.send}
        </IconButton>
        <IconButton type="button" variant="ghost" size="icon" icon={XIcon} title={text.close} className="size-11" onClick={onClose} />
      </div>
    </form>
  )
}
