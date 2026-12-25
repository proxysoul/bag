import { AddForm } from '@/components/add-form'
import type { DialogProps } from '@/components/opener'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { useText } from '@/strings/language'

export default function AddDialog({ open, onOpenChange }: DialogProps) {
  const text = useText()
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        aria-describedby={undefined}
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] gap-6 overflow-y-auto p-6 max-sm:top-4 max-sm:translate-y-0 sm:max-w-lg"
      >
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
