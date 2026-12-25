import { lazy, Suspense } from 'react'
import { useOnce } from '@/lib/use-once'

const RateCard = lazy(() => import('@/components/rate-card'))
const WAIT = 45_000

export function Rate() {
  const due = useOnce('asked-to-rate', WAIT)
  return (
    due && (
      <Suspense>
        <RateCard />
      </Suspense>
    )
  )
}
