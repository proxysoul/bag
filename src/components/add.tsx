import { lazy } from 'react'
import { AddSkeleton } from '@/components/dialog-skeleton'
import { Opener } from '@/components/opener'
import { PlusIcon } from '@/components/ui/plus'
import { text } from '@/strings'

const AddDialog = lazy(() => import('@/components/add-dialog'))

export const Add = () => (
  <Opener className="max-sm:px-3" icon={PlusIcon} dialog={AddDialog} skeleton={<AddSkeleton />}>
    {text.add}
  </Opener>
)
