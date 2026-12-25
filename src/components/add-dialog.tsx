import { AddForm } from '@/components/add-form'
import type { DialogProps } from '@/components/opener'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { text } from '@/strings'

export default function AddDialog({ open, onOpenChange }: DialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent aria-describedby={undefined} showCloseButton={false} className="gap-6 p-6 sm:max-w-lg">
        <DialogTitle className="text-lg font-semibold">{text.add}</DialogTitle>
        <AddForm
          onClose={() => onOpenChange(false)}
          onAdded={() => {
            onOpenChange(false)
            scrollTo({ top: 0, behavior: 'smooth' })
          }}
        />
      </DialogContent>
    </Dialog>
  )
}
