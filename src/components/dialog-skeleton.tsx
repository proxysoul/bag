import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

const card = 'absolute top-1/2 left-1/2 grid w-[calc(100%-2rem)] -translate-1/2 rounded-lg border bg-background'

const CellSkeleton = ({ className }: { className?: string }) => (
  <div className={cn('grid gap-1.5', className)}>
    <Skeleton className="h-4 w-24" />
    <Skeleton className="h-11" />
  </div>
)

export const AddSkeleton = () => (
  <div className={cn(card, 'gap-6 p-6 max-sm:top-4 max-sm:translate-y-0 sm:max-w-lg')}>
    <Skeleton className="h-4.5 w-32" />
    <div className="grid gap-4 sm:grid-cols-2">
      <CellSkeleton />
      <CellSkeleton />
      <CellSkeleton />
      <CellSkeleton />
      <CellSkeleton className="sm:col-span-2" />
      <div className="h-5 sm:col-span-2" />
      <Skeleton className="h-11 sm:col-span-2" />
    </div>
  </div>
)

export const ShareSkeleton = () => (
  <div className={cn(card, 'gap-5 p-6 sm:max-w-md')}>
    <Skeleton className="h-4.5 w-20" />
    <Skeleton className="mx-auto aspect-4/5 w-full max-w-[min(100%,46dvh)]" />
    <Skeleton className="h-10 lg:h-9" />
    <div className="grid grid-cols-2 gap-2">
      <Skeleton className="col-span-2 h-11" />
      <Skeleton className="h-11" />
      <Skeleton className="h-11" />
    </div>
  </div>
)

const LINES = [1, 2, 3, 4, 5, 6]

export const PrivacySkeleton = () => (
  <div className={cn(card, 'gap-5 p-7 sm:max-w-md')}>
    <Skeleton className="h-4 w-20" />
    {LINES.map((line) => (
      <div key={line} className="grid h-11.5 content-evenly">
        <Skeleton className="h-3.5" />
        <Skeleton className="h-3.5 w-2/3" />
      </div>
    ))}
  </div>
)
