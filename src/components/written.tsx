import { OfficialSource } from '@/components/official-source'
import { text } from '@/strings'

export function Written() {
  return (
    <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
      <li className="flex items-center gap-2">
        <span className="size-3 rounded-[3px] bg-chart" />
        {text.written}
      </li>
      <li className="flex items-center gap-2">
        <span className="official size-3 rounded-[3px]" />
        {text.official}
        <OfficialSource />
      </li>
    </ul>
  )
}
