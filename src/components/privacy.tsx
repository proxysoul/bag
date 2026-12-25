import { lazy } from 'react'
import { Opener } from '@/components/opener'
import { ShieldCheckIcon } from '@/components/ui/shield-check'
import { text } from '@/strings'

const PrivacyDialog = lazy(() => import('@/components/privacy-dialog'))

export const Privacy = ({ className }: { className?: string }) => (
  <Opener icon={ShieldCheckIcon} dialog={PrivacyDialog} variant="ghost" size="sm" className={className}>
    {text.privacy}
  </Opener>
)
