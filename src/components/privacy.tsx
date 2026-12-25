import { lazy } from 'react'
import { PrivacySkeleton } from '@/components/dialog-skeleton'
import { Opener } from '@/components/opener'
import { ShieldCheckIcon } from '@/components/ui/shield-check'
import { useText } from '@/strings/language'

const PrivacyDialog = lazy(() => import('@/components/privacy-dialog'))

export function Privacy({ className }: { className?: string }) {
  const text = useText()
  return (
    <Opener icon={ShieldCheckIcon} dialog={PrivacyDialog} skeleton={<PrivacySkeleton />} variant="ghost" size="sm" className={className}>
      {text.privacy}
    </Opener>
  )
}
