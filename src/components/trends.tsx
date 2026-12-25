import { Growth } from '@/components/growth'
import { Written } from '@/components/written'
import { useSalaries } from '@/data/store'
import { amount } from '@/lib/format'
import { useText } from '@/strings/language'

export function Trends() {
  const text = useText()
  const { answer, convert } = useSalaries()
  const bands = answer.bands.map(({ key, label, middle }) => ({ key, label, people: convert(middle) }))
  const people = new Map(answer.perYear.map((group) => [group.key, convert(group.middle)]))
  const official = new Map(answer.official.map((entry) => [String(entry.year), convert(entry.middle)]))
  const years = [...new Set([...people.keys(), ...official.keys()])]
    .sort()
    .map((year) => ({ key: year, label: year, people: people.get(year) ?? null, official: official.get(year) ?? null }))

  return (
    <div className="grid gap-6">
      <div className="grid gap-x-16 gap-y-14 lg:grid-cols-2">
        {bands.length > 0 && <Growth title={text.byExperience} bars={bands} show={amount} />}
        {years.length > 1 && <Growth title={text.overTime} bars={years} show={amount} />}
      </div>
      {official.size > 0 && <Written />}
    </div>
  )
}
