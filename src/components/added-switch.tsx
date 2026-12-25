import { Switch } from '@/components/ui/switch'
import { useSalaries } from '@/data/store'
import { grouped } from '@/lib/format'
import { useText } from '@/strings/language'

export function AddedSwitch() {
  const text = useText()
  const { showAdded, toggleAdded, addedCount } = useSalaries()
  return (
    <label className="mt-2 flex h-11 w-fit cursor-pointer items-center gap-3 text-sm">
      <Switch checked={showAdded} onCheckedChange={toggleAdded} />
      <span>{text.showAdded}</span>
      {showAdded && addedCount !== null && <span className="text-muted-foreground">{grouped(addedCount, text.code) || '0'}</span>}
    </label>
  )
}
