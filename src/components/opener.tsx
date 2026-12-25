import { Suspense, useState, type ComponentProps, type ComponentType, type LazyExoticComponent } from 'react'
import { IconButton } from '@/components/lively'

export type DialogProps = { open: boolean; onOpenChange: (open: boolean) => void }

type Props = Omit<ComponentProps<typeof IconButton>, 'onClick'> & { dialog: LazyExoticComponent<ComponentType<DialogProps>> }

export function Opener({ dialog: Dialog, ...props }: Props) {
  const [open, setOpen] = useState(false)
  const [wanted, setWanted] = useState(false)
  const show = () => {
    setWanted(true)
    setOpen(true)
  }
  return (
    <>
      <IconButton {...props} onClick={show} />
      {wanted && (
        <Suspense>
          <Dialog open={open} onOpenChange={setOpen} />
        </Suspense>
      )}
    </>
  )
}
