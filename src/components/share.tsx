import { lazy } from 'react'
import { ShareSkeleton } from '@/components/dialog-skeleton'
import { Opener } from '@/components/opener'
import { SendIcon } from '@/components/ui/send'
import { useText } from '@/strings/language'

const ShareDialog = lazy(() => import('@/components/share-dialog'))

export function ShareButton() {
  const text = useText()
  return (
    <Opener icon={SendIcon} dialog={ShareDialog} skeleton={<ShareSkeleton />} variant="outline" className="shrink-0 bg-card shadow-none max-sm:px-3">
      {text.share}
    </Opener>
  )
}
