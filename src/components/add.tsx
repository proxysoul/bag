import { lazy } from 'react'
import { Opener } from '@/components/opener'
import { PlusIcon } from '@/components/ui/plus'
import { text } from '@/strings'

const AddDialog = lazy(() => import('@/components/add-dialog'))

export const Add = () => (
  <Opener icon={PlusIcon} dialog={AddDialog}>
    {text.add}
  </Opener>
)
