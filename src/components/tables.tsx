import { useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowDown } from 'lucide-react'
import { IconButton } from '@/components/lively'
import { settle } from '@/lib/motion'
import { Rolling } from '@/components/rolling'
import { Button } from '@/components/ui/button'
import { ChevronDownIcon } from '@/components/ui/chevron-down'
import { useSalaries, type JobRow } from '@/data/store'
import type { Salary } from '@/data/types'
import { amount, day } from '@/lib/format'
import { cn } from '@/lib/utils'
import { text } from '@/strings'

const PAGE = 25

type Column<T> = {
  key: string
  label: string
  right?: boolean
  wide?: boolean
  sort: (a: T, b: T) => number
  cell: (row: T) => ReactNode
}

type TableProps<T> = {
  columns: Column<T>[]
  rows: T[]
  grid: string
  first: { key: string; down: boolean }
  idOf: (row: T) => string
  marked?: (row: T) => boolean
  onOpen?: (row: T) => void
}

function IndexTable<T>({ columns, rows, grid, first, idOf, marked, onOpen }: TableProps<T>) {
  const [order, setOrder] = useState(first)
  const [limit, setLimit] = useState(PAGE)
  const column = columns.find(({ key }) => key === order.key) ?? columns[0]
  const sorted = rows.toSorted((a, b) => column.sort(a, b) * (order.down ? -1 : 1))
  const Row = onOpen ? 'button' : 'div'

  return (
    <>
      <div className={cn(grid, 'border-b text-xs text-muted-foreground')}>
        {columns.map(({ key, label, right, wide }) => (
          <button
            key={key}
            type="button"
            onClick={() => setOrder({ key, down: order.key === key ? !order.down : false })}
            className={cn('flex h-10 items-center gap-1 transition-colors hover:text-foreground', right && 'flex-row-reverse', wide && 'max-md:hidden', order.key === key && 'text-foreground')}
          >
            {label}
            <motion.span initial={false} animate={{ opacity: order.key === key ? 1 : 0, rotate: order.down ? 0 : 180 }} transition={settle}>
              <ArrowDown size={12} />
            </motion.span>
          </button>
        ))}
      </div>
      <ul>
        <AnimatePresence initial={false} mode="popLayout">
          {sorted.slice(0, limit).map((row) => (
            <motion.li key={idOf(row)} layout="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={settle} className="border-b">
              <Row
                onClick={onOpen && (() => onOpen(row))}
                className={cn(grid, 'min-h-13 w-full items-center py-2 text-left text-sm', onOpen && 'transition-colors hover:bg-accent/60', marked?.(row) && 'text-mark')}
              >
                {columns.map(({ key, right, wide, cell }) => (
                  <div key={key} className={cn('min-w-0', right && 'text-right tabular-nums', wide && 'max-md:hidden')}>
                    {cell(row)}
                  </div>
                ))}
              </Row>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {!rows.length && <p className="py-12 text-sm text-muted-foreground">{text.nothing}</p>}
      {rows.length > limit && (
        <IconButton after icon={ChevronDownIcon} variant="ghost" size="sm" className="mt-3 -ml-3 font-normal text-muted-foreground" onClick={() => setLimit(limit + PAGE)}>
          {text.more}
        </IconButton>
      )}
    </>
  )
}

const Name = ({ title, below }: { title: string; below: string }) => (
  <>
    <span className="block truncate text-[0.9375rem] font-medium">{title}</span>
    <span className="block truncate text-xs text-muted-foreground md:hidden">{below}</span>
  </>
)

const quiet = 'block truncate text-muted-foreground'
const names = (a: string, b: string) => a.localeCompare(b, 'sv')

type View = 'jobs' | 'salaries'

export function Tables() {
  const { catalog, index, salaries, newest, change, convert } = useSalaries()
  const [view, setView] = useState<View>('jobs')
  const fieldOf = (key: string) => catalog.fields.find((field) => field.key === key)?.label ?? ''
  const jobOf = (salary: Salary) => catalog.jobs[salary.job]
  const regionOf = (salary: Salary) => catalog.regions[salary.region]?.label ?? '–'
  const yearsOf = (salary: Salary) => (salary.years === null ? '–' : `${Math.round(salary.years)} ${text.yearsShort}`)

  const most = Math.max(1, ...index.map(({ summary }) => summary.middle))

  const openJob = ({ job }: JobRow) => {
    change({ job: job.key, query: job.label })
    scrollTo({ top: 0, behavior: 'smooth' })
  }

  const views: { key: View; label: string; count: number }[] = [
    { key: 'jobs', label: text.jobs, count: index.length },
    { key: 'salaries', label: text.people, count: salaries.length },
  ]

  return (
    <section>
      <div className="flex gap-7 border-b text-lg">
        {views.map(({ key, label, count }) => (
          <Button
            key={key}
            variant="ghost"
            onClick={() => setView(key)}
            className={cn('relative h-12 rounded-none px-0 text-base font-medium hover:bg-transparent dark:hover:bg-transparent', view !== key && 'text-muted-foreground')}
          >
            {label}
            <span className="font-normal text-muted-foreground tabular-nums">{count}</span>
            {view === key && <motion.span layoutId="table" className="absolute inset-x-0 -bottom-px h-0.5 bg-foreground" transition={settle} />}
          </Button>
        ))}
      </div>

      {view === 'jobs' ? (
        <IndexTable
          key="jobs"
          rows={index}
          idOf={({ job }) => job.key}
          first={{ key: 'count', down: true }}
          onOpen={openJob}
          grid="grid grid-cols-[minmax(0,1fr)_7rem] gap-x-6 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_4rem_minmax(0,1.3fr)_6rem]"
          columns={[
            {
              key: 'job',
              label: text.job,
              sort: (a, b) => names(a.job.label, b.job.label),
              cell: ({ job, summary }) => <Name title={job.label} below={`${fieldOf(job.field)} · ${text.peopleCount(summary.count)}`} />,
            },
            {
              key: 'field',
              label: text.field,
              wide: true,
              sort: (a, b) => names(fieldOf(a.job.field), fieldOf(b.job.field)),
              cell: ({ job }) => <span className={quiet}>{fieldOf(job.field)}</span>,
            },
            { key: 'count', label: text.people, wide: true, right: true, sort: (a, b) => a.summary.count - b.summary.count, cell: ({ summary }) => summary.count || '' },
            {
              key: 'middle',
              label: text.normal,
              right: true,
              sort: (a, b) => a.summary.middle - b.summary.middle,
              cell: ({ summary, official }) => (
                <span className="flex items-center justify-end gap-4">
                  <span className="h-2 flex-1 max-md:hidden">
                    <motion.span
                      className="block h-full origin-left rounded-full bg-chart-soft"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: summary.middle / most }}
                      transition={settle}
                    />
                  </span>
                  {summary.count > 0 ? (
                    <Rolling value={convert(summary.middle)} format={amount} className="w-16 text-right text-[0.9375rem] font-medium" />
                  ) : (
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <span className="official size-2.5 rounded-[2px] md:hidden" />
                      <span className="md:hidden">{official && amount(convert(official.middle))}</span>
                    </span>
                  )}
                </span>
              ),
            },
            {
              key: 'official',
              label: text.officialPay,
              wide: true,
              right: true,
              sort: (a, b) => (a.official?.middle ?? 0) - (b.official?.middle ?? 0),
              cell: ({ official }) => official && <Rolling value={convert(official.middle)} format={amount} className="text-muted-foreground" />,
            },
          ]}
        />
      ) : (
        <IndexTable
          key="salaries"
          rows={salaries}
          idOf={({ id }) => String(id)}
          first={{ key: 'date', down: true }}
          marked={({ id }) => id === newest}
          grid="grid grid-cols-[minmax(0,1fr)_7rem] gap-x-6 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_7rem_7rem_6rem]"
          columns={[
            {
              key: 'job',
              label: text.job,
              sort: (a, b) => names(jobOf(a).label, jobOf(b).label),
              cell: (salary) => <Name title={jobOf(salary).label} below={`${regionOf(salary)} · ${yearsOf(salary)} · ${day(salary.date)}`} />,
            },
            { key: 'region', label: text.region, wide: true, sort: (a, b) => names(regionOf(a), regionOf(b)), cell: (salary) => <span className={quiet}>{regionOf(salary)}</span> },
            { key: 'years', label: text.years, wide: true, right: true, sort: (a, b) => (a.years ?? -1) - (b.years ?? -1), cell: yearsOf },
            { key: 'date', label: text.date, wide: true, right: true, sort: (a, b) => a.date.localeCompare(b.date) || a.id - b.id, cell: (salary) => day(salary.date) },
            { key: 'pay', label: text.pay, right: true, sort: (a, b) => a.amount - b.amount, cell: (salary) => <Rolling value={convert(salary.amount)} format={amount} className="text-[0.9375rem] font-medium" /> },
          ]}
        />
      )}
    </section>
  )
}
