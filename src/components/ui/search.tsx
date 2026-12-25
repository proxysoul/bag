import * as motion from 'motion/react-m'
import { IconFrame, type IconProps } from './animated-icon'

export const SearchIcon = (props: IconProps) => (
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
        transition={{
          duration: 1,
          bounce: 0.3,
        }}
        variants={{
          normal: { x: 0, y: 0 },
          animate: {
            x: [0, 0, -3, 0],
            y: [0, -4, 0, 0],
          },
        }}
        viewBox="0 0 24 24"
        width={size}
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </motion.svg>
    )}
  />
)
