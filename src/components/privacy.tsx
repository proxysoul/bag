import { lazy } from 'react'
import { PrivacySkeleton } from '@/components/dialog-skeleton'
import { Opener } from '@/components/opener'
import { ShieldCheckIcon } from '@/components/ui/shield-check'
import { text } from '@/strings'

const PrivacyDialog = lazy(() => import('@/components/privacy-dialog'))

export const Privacy = ({ className }: { className?: string }) => (
  <Opener icon={ShieldCheckIcon} dialog={PrivacyDialog} skeleton={<PrivacySkeleton />} variant="ghost" size="sm" className={className}>
    {text.privacy}
  </Opener>
)
