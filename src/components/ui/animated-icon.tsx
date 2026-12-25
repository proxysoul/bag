import { useAnimation } from 'motion/react'
import { type ComponentType, type ReactNode, type Ref, useImperativeHandle } from 'react'

type Controls = ReturnType<typeof useAnimation>
export type IconHandle = { startAnimation: () => void; stopAnimation: () => void }
export type IconProps = { ref?: Ref<IconHandle>; size?: number; className?: string }
export type AnimatedIcon = ComponentType<IconProps>

export function IconFrame({ ref, size = 28, className, draw }: IconProps & { draw: (controls: Controls, size: number) => ReactNode }) {
  const controls = useAnimation()
  useImperativeHandle(ref, () => ({
    startAnimation: () => controls.start('animate'),
    stopAnimation: () => controls.start('normal'),
  }))
  return <div className={className}>{draw(controls, size)}</div>
}
