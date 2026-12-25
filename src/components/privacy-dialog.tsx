import type { DialogProps } from '@/components/opener'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { useText } from '@/strings/language'

export default function PrivacyDialog(props: DialogProps) {
  const text = useText()
  return (
    <Dialog {...props}>
      <DialogContent aria-describedby={undefined} className="gap-5 p-7 sm:max-w-md">
        <DialogTitle className="text-base font-medium">{text.privacy}</DialogTitle>
        {text.privacyLines.map((line) => (
          <p key={line} className="text-sm leading-relaxed text-pretty">
            {line}
          </p>
        ))}
      </DialogContent>
    </Dialog>
  )
}
