import { Star } from 'lucide-react'
import { IconButton } from '@/components/lively'
import { GithubIcon } from '@/components/ui/github'
import { REPO } from '@/data/repo'
import { useSalaries } from '@/data/store'
import { grouped } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useText } from '@/strings/language'

export function GithubLink({ className }: { className?: string }) {
  const text = useText()
  const { stars } = useSalaries().catalog
  if (stars === null) return null
  return (
    <IconButton
      icon={GithubIcon}
      iconSize={18}
      variant="ghost"
      size="sm"
      className={cn('h-10 px-2.5 font-normal text-muted-foreground hover:text-foreground lg:h-9', className)}
      asLink={{ href: `https://github.com/${REPO}`, target: '_blank', rel: 'noreferrer', 'aria-label': text.github(stars) }}
    >
      <span className="flex items-center gap-1 tabular-nums">
        <Star className="size-3.5" strokeWidth={0} fill="var(--star)" />
        {grouped(stars, text.code) || '0'}
      </span>
    </IconButton>
  )
}
