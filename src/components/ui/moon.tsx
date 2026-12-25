import type { Transition, Variants } from 'motion/react'
import * as motion from 'motion/react-m'
import { IconFrame, type IconProps } from './animated-icon'

const SVG_VARIANTS: Variants = {
  normal: {
    rotate: 0,
  },
  animate: {
    rotate: [0, -10, 10, -5, 5, 0],
  },
}

const SVG_TRANSITION: Transition = {
  duration: 1.2,
  ease: 'easeInOut',
}

export const MoonIcon = (props: IconProps) => (
  <IconFrame
    {...props}
    draw={(controls, size) => (
      <motion.svg
        aria-hidden="true"
        animate={controls}
        fill="none"
        height={size}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        transition={SVG_TRANSITION}
        variants={SVG_VARIANTS}
        viewBox="0 0 24 24"
        width={size}
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
      </motion.svg>
    )}
  />
)
