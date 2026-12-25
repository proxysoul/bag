import { Earth } from 'lucide-react'
import { cn } from '@/lib/utils'

export const UNKNOWN = 'ZZ'

export const Flag = ({ code, className }: { code: string; className?: string }) =>
  code === UNKNOWN ? (
    <Earth className={cn('size-5 text-muted-foreground', className)} strokeWidth={1.5} />
  ) : (
    <img
      src={`/flags/${code.toLowerCase()}.svg`}
      alt=""
      width={20}
      height={20}
      loading="lazy"
      className={cn('size-5 rounded-full object-cover ring-1 ring-foreground/10', className)}
    />
  )
