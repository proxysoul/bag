import { type ComponentProps, useRef } from 'react'
import type { AnimatedIcon, IconHandle } from '@/components/ui/animated-icon'
import { Button } from '@/components/ui/button'

export function useLively() {
  const ref = useRef<IconHandle>(null)
  const play = {
    onPointerEnter: () => ref.current?.startAnimation(),
    onPointerLeave: () => ref.current?.stopAnimation(),
    onFocus: () => ref.current?.startAnimation(),
    onBlur: () => ref.current?.stopAnimation(),
  }
  return { ref, play }
}

type Props = ComponentProps<typeof Button> & { icon: AnimatedIcon; iconSize?: number; asLink?: ComponentProps<'a'> }

export function IconButton({ icon: Icon, iconSize = 16, asLink, children, ...props }: Props) {
  const { ref, play } = useLively()
  const inside = (
    <>
      <Icon ref={ref} size={iconSize} className="shrink-0" />
      {children}
    </>
  )
  return (
    <Button {...play} {...props} asChild={Boolean(asLink)}>
      {asLink ? <a {...asLink}>{inside}</a> : inside}
    </Button>
  )
}
