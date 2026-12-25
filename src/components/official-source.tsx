import { useSalaries } from '@/data/store'

export function OfficialSource() {
  const { source } = useSalaries().catalog
  return (
    source && (
      <a href={source.url} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-foreground">
        {source.name}
      </a>
    )
  )
}
