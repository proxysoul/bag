import { ShieldCheckIcon } from '@/components/ui/shield-check'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { IconButton } from '@/components/lively'
import { text } from '@/strings'

export function Privacy({ className }: { className?: string }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <IconButton icon={ShieldCheckIcon} variant="ghost" size="sm" className={className}>
          {text.privacy}
        </IconButton>
      </DialogTrigger>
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
