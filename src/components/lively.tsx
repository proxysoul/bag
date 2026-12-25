import { useRef, type ComponentProps, type ForwardRefExoticComponent, type RefAttributes } from 'react'
import { Button } from '@/components/ui/button'

type Handle = { startAnimation: () => void; stopAnimation: () => void }
export type AnimatedIcon = ForwardRefExoticComponent<{ size?: number; className?: string } & RefAttributes<Handle>>

export function useLively() {
  const ref = useRef<Handle>(null)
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
