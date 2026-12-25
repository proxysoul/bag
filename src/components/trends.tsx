import { Growth } from '@/components/growth'
import { Ranking } from '@/components/ranking'
import { Written } from '@/components/written'
import { AREAS } from '@/data/areas'
import { useSalaries } from '@/data/store'
import { cn } from '@/lib/utils'
import { useText } from '@/strings/language'

const AGES = ['18-24', '25-34', '35-44', '45-54', '55-64', '65-68']
const EDUCATIONS = ['2', '3', '4', '5', '6', '7'] as const
const SECTORS = ['5', '4', '1', '3', '2'] as const
const SEXES = ['2', '1'] as const
const NEW_METHOD = 2023

export function Trends() {
  const text = useText()
  const { answer, detail, isLoading, convert, money } = useSalaries()
  const bands = answer.bands.map(({ key, label, middle }) => ({ key, label, value: convert(middle) }))
  const fromScb = answer.history.length > 0
  const years = fromScb
    ? answer.history.map((entry) => ({ key: String(entry.year), label: String(entry.year), value: convert(entry.middle) }))
    : answer.perYear.map(({ key, label, middle }) => ({ key, label, value: convert(middle) }))
  const hasOldMethod = answer.history.some((entry) => entry.year < NEW_METHOD)

  const barsOf = <Key extends string>(pays: Record<string, number>, keys: readonly Key[], names: Record<Key, string>) =>
    keys.flatMap((key) => (pays[key] ? [{ key, label: names[key], value: convert(pays[key]) }] : []))
  const { age = {}, region = {}, education = {}, sector = {}, sex = {} } = detail?.detail ?? {}
  const ages = AGES.flatMap((key) => (age[key] ? [{ key, label: key.replace('-', '–'), value: convert(age[key]) }] : []))
  const rankings = [
    { title: text.byArea, bars: barsOf(region, AREAS, text.areas).map((bar) => ({ ...bar, isQuiet: answer.area !== null && bar.key !== answer.area })) },
    { title: text.byEducation, bars: barsOf(education, EDUCATIONS, text.educations) },
    { title: text.bySector, bars: barsOf(sector, SECTORS, text.sectors) },
    { title: text.bySex, bars: barsOf(sex, SEXES, text.sexes) },
  ]

  return (
    <div className="grid gap-10">
      <div className={cn('grid gap-x-16 gap-y-14 transition-opacity duration-300 lg:grid-cols-2', isLoading && 'opacity-50')}>
        {years.length > 1 && (
          <Growth title={text.overTime} isWritten={!fromScb} bars={years} show={money.amount} note={hasOldMethod ? text.newMethod : undefined} />
        )}
        {ages.length > 1 && <Growth title={text.byAge} bars={ages} show={money.amount} />}
        {rankings.map(({ title, bars }) => bars.length > 1 && <Ranking key={title} title={title} bars={bars} show={money.amount} />)}
        {bands.length > 0 && <Growth title={text.byExperience} isWritten bars={bands} show={money.amount} />}
      </div>
      <Written />
    </div>
  )
}
