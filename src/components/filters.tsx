import { Pick } from '@/components/pick'
import type { AnimatedIcon } from '@/components/ui/animated-icon'
import { BriefcaseBusinessIcon } from '@/components/ui/briefcase-business'
import { CalendarDaysIcon } from '@/components/ui/calendar-days'
import { HistoryIcon } from '@/components/ui/history'
import { MapPinIcon } from '@/components/ui/map-pin'
import { BANDS } from '@/data/stats'
import { useSalaries } from '@/data/store'
import type { Band } from '@/data/types'
import { useText } from '@/strings/language'

export type FilterName = 'field' | 'region' | 'band' | 'year'

const ICONS: Record<FilterName, AnimatedIcon> = {
  field: BriefcaseBusinessIcon,
  region: MapPinIcon,
  band: HistoryIcon,
  year: CalendarDaysIcon,
}

export function Filter({ name, icon, className }: { name: FilterName; icon?: boolean; className?: string }) {
  const text = useText()
  const { catalog, years, filters, change } = useSalaries()
  const shared = { className, icon: icon ? ICONS[name] : undefined }

  if (name === 'field')
    return <Pick {...shared} name={text.field} value={filters.field} any={text.anyField} options={catalog.fields} onChange={(field) => change({ field })} />
  if (name === 'region')
    return (
      <Pick {...shared} name={text.region} value={filters.region} any={text.anyRegion} options={catalog.regions} onChange={(region) => change({ region })} />
    )
  if (name === 'band')
    return (
      <Pick
        {...shared}
        name={text.years}
        value={filters.band}
        any={text.anyExperience}
        options={BANDS.map(({ key }) => ({ key, label: `${text.band[key]} ${text.yearsShort}` }))}
        onChange={(band) => change({ band: band as Band | null })}
      />
    )
  return (
    <Pick
      {...shared}
      name={text.date}
      value={filters.year ? String(filters.year) : null}
      any={text.latest}
      options={years.toReversed().map((year) => ({ key: String(year), label: String(year) }))}
      onChange={(year) => change({ year: year ? Number(year) : null })}
    />
  )
}
