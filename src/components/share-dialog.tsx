import { useState } from 'react'
import { AlsoCurrencies } from '@/components/also-currencies'
import { IconButton } from '@/components/lively'
import type { DialogProps } from '@/components/opener'
import { CheckIcon } from '@/components/ui/check'
import { CopyIcon } from '@/components/ui/copy'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { DownloadIcon } from '@/components/ui/download'
import { SendIcon } from '@/components/ui/send'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { cardOf } from '@/data/card-address'
import { useSalaries } from '@/data/store'
import type { Currency } from '@/data/types'
import { cn } from '@/lib/utils'
import { useText } from '@/strings/language'

const COPIED = 1_800

export default function ShareDialog({ open, onOpenChange }: DialogProps) {
  const text = useText()
  const { yours, shareAddress, title, currency } = useSalaries()
  const [withPay, setWithPay] = useState(true)
  const [picked, setPicked] = useState<Currency[]>([])
  const [ready, setReady] = useState('')
  const [copied, setCopied] = useState(false)
  const also = picked.filter((code) => code !== currency)
  const address = shareAddress(withPay, also)
  const picture = cardOf(address, 'tall')
  const link = location.origin + address
  const canShare = 'share' in navigator

  const copy = async () => {
    await navigator.clipboard.writeText(link)
    setCopied(true)
    setTimeout(() => setCopied(false), COPIED)
  }

  const share = async () => {
    const file = new File([await (await fetch(picture)).blob()], 'bag.png', { type: 'image/png' })
    const data = { title, url: link, files: [file] }
    await navigator.share(navigator.canShare(data) ? data : { title, url: link }).catch(() => null)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent aria-describedby={undefined} className="max-h-[calc(100dvh-2rem)] gap-5 overflow-y-auto p-6 sm:max-w-md">
        <DialogTitle className="text-lg font-semibold">{text.share}</DialogTitle>
        <div className="relative mx-auto aspect-4/5 w-full max-w-[min(100%,46dvh)] overflow-hidden rounded-lg border">
          {ready !== picture && <Skeleton className="absolute inset-0 rounded-none" />}
          <img
            src={picture}
            alt={title}
            onLoad={() => setReady(picture)}
            className={cn('size-full transition-opacity duration-300', ready !== picture && 'opacity-0')}
          />
        </div>
        {yours !== null && (
          <label className="flex h-8 items-center justify-between text-sm">
            {text.showPay}
            <Switch checked={withPay} onCheckedChange={setWithPay} />
          </label>
        )}
        <AlsoCurrencies value={also} onChange={setPicked} />
        <div className="grid grid-cols-2 gap-2">
          {canShare && (
            <IconButton icon={SendIcon} className="col-span-2 h-11" onClick={share}>
              {text.share}
            </IconButton>
          )}
          <IconButton icon={copied ? CheckIcon : CopyIcon} variant="outline" className="h-11 shadow-none" onClick={copy}>
            {copied ? text.copied : text.copyLink}
          </IconButton>
          <IconButton icon={DownloadIcon} variant="outline" className="h-11 shadow-none" asLink={{ href: picture, download: 'bag.png' }}>
            {text.savePicture}
          </IconButton>
        </div>
      </DialogContent>
    </Dialog>
  )
}
