import { type ComponentProps, type ComponentType, type LazyExoticComponent, type ReactNode, Suspense, useState } from 'react'
import { createPortal } from 'react-dom'
import { IconButton } from '@/components/lively'

export type DialogProps = { open: boolean; onOpenChange: (open: boolean) => void }

type Props = Omit<ComponentProps<typeof IconButton>, 'onClick'> & {
  dialog: LazyExoticComponent<ComponentType<DialogProps>>
  skeleton: ReactNode
}

export function Opener({ dialog: Dialog, skeleton, ...props }: Props) {
  const [open, setOpen] = useState(false)
  const [wanted, setWanted] = useState(false)
  const show = () => {
    setWanted(true)
    setOpen(true)
  }
  const waiting = () => createPortal(<div className="fixed inset-0 z-50 bg-black/50">{skeleton}</div>, document.body)
  return (
    <>
      <IconButton {...props} onClick={show} />
      {wanted && (
        <Suspense fallback={waiting()}>
          <Dialog open={open} onOpenChange={setOpen} />
        </Suspense>
      )}
    </>
  )
}
