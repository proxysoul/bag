import { useState } from 'react'
import { AddForm } from '@/components/add-form'
import { IconButton } from '@/components/lively'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { PlusIcon } from '@/components/ui/plus'
import { text } from '@/strings'

export function Add() {
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <IconButton icon={PlusIcon}>{text.add}</IconButton>
      </DialogTrigger>
      <DialogContent aria-describedby={undefined} showCloseButton={false} className="gap-6 p-6 sm:max-w-lg">
        <DialogTitle className="text-lg font-semibold">{text.add}</DialogTitle>
        <AddForm
          onClose={() => setOpen(false)}
          onAdded={() => {
            setOpen(false)
            scrollTo({ top: 0, behavior: 'smooth' })
          }}
        />
      </DialogContent>
    </Dialog>
  )
}
