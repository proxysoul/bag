import { useVirtualizer } from '@tanstack/react-virtual'
import { ArrowDown } from 'lucide-react'
import * as motion from 'motion/react-m'
import { type ReactNode, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import type { JobRow } from '@/data/answer'
import { useSalaries } from '@/data/store'
import type { Job, Salary } from '@/data/types'
import { day } from '@/lib/format'
import { settle } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { useText } from '@/strings/language'

const ROW = 56
const MOST_TALL = ROW * 10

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
  first: { key: string; down: boolean } | null
  idOf: (row: T) => string
  marked?: (row: T) => boolean
  onOpen?: (row: T) => void
}

function IndexTable<T>({ columns, rows, grid, first, idOf, marked, onOpen }: TableProps<T>) {
  'use no memo'
  const text = useText()
  const [order, setOrder] = useState(first)
  const box = useRef<HTMLDivElement>(null)
  const column = columns.find(({ key }) => key === order?.key)
  const sorted = column ? rows.toSorted((a, b) => column.sort(a, b) * (order?.down ? -1 : 1)) : rows
  const Row = onOpen ? 'button' : 'div'
  const tall = sorted.length * ROW
  const virtual = useVirtualizer({
    count: sorted.length,
    getScrollElement: () => box.current,
    estimateSize: () => ROW,
    getItemKey: (place) => idOf(sorted[place]),
    initialRect: { width: 0, height: MOST_TALL },
    overscan: 6,
  })

  return (
    <>
      <div className={cn(grid, 'border-b pr-3 text-xs text-muted-foreground')}>
        {columns.map(({ key, label, right, wide }) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setOrder({ key, down: order?.key === key ? !order.down : false })
              box.current?.scrollTo({ top: 0 })
            }}
            className={cn(
              'flex h-10 items-center gap-1 transition-colors hover:text-foreground',
              right && 'flex-row-reverse',
              wide && 'max-md:hidden',
              order?.key === key && 'text-foreground',
            )}
          >
            {label}
            <ArrowDown size={12} className={cn('transition duration-300', order?.key !== key && 'opacity-0', !order?.down && 'rotate-180')} />
          </button>
        ))}
      </div>
      <div ref={box} className="overflow-y-auto [scrollbar-width:thin]" style={{ height: Math.min(tall, MOST_TALL) }}>
        <ul className="relative" style={{ height: tall }}>
          {virtual.getVirtualItems().map(({ key, index, start }) => {
            const row = sorted[index]
            return (
              <li
                key={key}
                className="absolute inset-x-0 top-0 border-b transition-transform duration-500 ease-out-strong"
                style={{ height: ROW, transform: `translateY(${start}px)` }}
              >
                <Row
                  onClick={onOpen && (() => onOpen(row))}
                  className={cn(
                    grid,
                    'h-full w-full items-center pr-3 text-left text-sm',
                    onOpen && 'transition-colors hover:bg-accent/60',
                    marked?.(row) && 'text-mark',
                  )}
                >
                  {columns.map(({ key: name, right, wide, cell }) => (
                    <span key={name} className={cn('block min-w-0', right && 'text-right tabular-nums', wide && 'max-md:hidden')}>
                      {cell(row)}
                    </span>
                  ))}
                </Row>
              </li>
            )
          })}
        </ul>
      </div>
      {!rows.length && <p className="py-12 text-sm text-muted-foreground">{text.nothing}</p>}
    </>
  )
}

const Name = ({ job, below }: { job: Job; below: string }) => (
  <>
    <span className="block truncate text-[0.9375rem] font-medium">
      {job.label}
      {job.other && <span className="ml-2 text-sm font-normal text-muted-foreground max-md:hidden">{job.other}</span>}
    </span>
    <span className="block truncate text-xs text-muted-foreground md:hidden">{below}</span>
  </>
)

const quiet = 'block truncate text-muted-foreground'
const names = (a: string, b: string) => a.localeCompare(b, 'sv')

type View = 'jobs' | 'salaries'

export function Tables() {
  const text = useText()
  const { catalog, index, salaries, newest, change, convert, money } = useSalaries()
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
            className={cn(
              'relative h-12 rounded-none px-0 text-base font-medium hover:bg-transparent dark:hover:bg-transparent',
              view !== key && 'text-muted-foreground',
            )}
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
          first={null}
          onOpen={openJob}
          grid="grid grid-cols-[minmax(0,1fr)_7rem] gap-x-6 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_4rem_minmax(0,1.3fr)_6rem]"
          columns={[
            {
              key: 'job',
              label: text.job,
              sort: (a, b) => names(a.job.label, b.job.label),
              cell: ({ job, summary }) => (
                <Name job={job} below={[job.other, summary.count > 0 && text.peopleCount(summary.count)].filter(Boolean).join(' · ')} />
              ),
            },
            {
              key: 'field',
              label: text.field,
              wide: true,
              sort: (a, b) => names(fieldOf(a.job.field), fieldOf(b.job.field)),
              cell: ({ job }) => <span className={quiet}>{fieldOf(job.field)}</span>,
            },
            {
              key: 'count',
              label: text.people,
              wide: true,
              right: true,
              sort: (a, b) => a.summary.count - b.summary.count,
              cell: ({ summary }) => summary.count || '',
            },
            {
              key: 'middle',
              label: text.normal,
              right: true,
              sort: (a, b) => a.summary.middle - b.summary.middle,
              cell: ({ summary, official }) => (
                <span className="flex items-center justify-end gap-4">
                  <span className="h-2 flex-1 max-md:hidden">
                    <span
                      className="block h-full origin-left rounded-full bg-chart-soft transition-transform duration-500 ease-out-strong"
                      style={{ transform: `scaleX(${summary.middle / most})` }}
                    />
                  </span>
                  {summary.count > 0 ? (
                    <span className="w-16 text-right text-[0.9375rem] font-medium">{money.amount(convert(summary.middle))}</span>
                  ) : (
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <span className="official size-2.5 rounded-[2px] md:hidden" />
                      <span className="md:hidden">{official && money.amount(convert(official.middle))}</span>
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
              cell: ({ official }) => official && <span className="text-muted-foreground">{money.amount(convert(official.middle))}</span>,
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
              cell: (salary) => <Name job={jobOf(salary)} below={`${regionOf(salary)} · ${yearsOf(salary)} · ${day(salary.date, text.code)}`} />,
            },
            {
              key: 'region',
              label: text.region,
              wide: true,
              sort: (a, b) => names(regionOf(a), regionOf(b)),
              cell: (salary) => <span className={quiet}>{regionOf(salary)}</span>,
            },
            { key: 'years', label: text.years, wide: true, right: true, sort: (a, b) => (a.years ?? -1) - (b.years ?? -1), cell: yearsOf },
            {
              key: 'date',
              label: text.date,
              wide: true,
              right: true,
              sort: (a, b) => a.date.localeCompare(b.date) || a.id - b.id,
              cell: (salary) => day(salary.date, text.code),
            },
            {
              key: 'pay',
              label: text.pay,
              right: true,
              sort: (a, b) => a.amount - b.amount,
              cell: (salary) => <span className="text-[0.9375rem] font-medium">{money.amount(convert(salary.amount))}</span>,
            },
          ]}
        />
      )}
    </section>
  )
}
