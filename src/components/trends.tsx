import { Growth } from '@/components/growth'
import type { Group } from '@/data/stats'
import { useSalaries } from '@/data/store'
import { amount } from '@/lib/format'
import { text } from '@/strings'

export function Trends() {
  const { answer, convert } = useSalaries()
  const shown = (groups: Group[]) => groups.map((group) => ({ ...group, middle: convert(group.middle) }))
  return (
    <section className="grid gap-x-16 gap-y-14 lg:grid-cols-2">
      <Growth title={text.byExperience} groups={shown(answer.bands)} show={amount} />
      {answer.perYear.length > 1 && <Growth title={text.overTime} groups={shown(answer.perYear)} show={amount} />}
    </section>
  )
}
