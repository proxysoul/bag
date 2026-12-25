import { lazy } from 'react'
import { AddSkeleton } from '@/components/dialog-skeleton'
import { Opener } from '@/components/opener'
import { PlusIcon } from '@/components/ui/plus'
import { useText } from '@/strings/language'

const AddDialog = lazy(() => import('@/components/add-dialog'))

export function Add() {
  const text = useText()
  return (
    <Opener className="max-sm:px-3" icon={PlusIcon} dialog={AddDialog} skeleton={<AddSkeleton />}>
      <span className="max-sm:hidden">{text.add}</span>
      <span className="sm:hidden">{text.addShort}</span>
    </Opener>
  )
}
