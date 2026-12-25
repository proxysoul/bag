import { useSalaries } from '@/data/store'

export function OfficialSource({ name }: { name?: string }) {
  const { source } = useSalaries().catalog
  return (
    source && (
      <a href={source.url} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-foreground">
        {name ?? source.name}
      </a>
    )
  )
}
