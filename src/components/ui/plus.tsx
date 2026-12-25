import * as motion from 'motion/react-m'
import { IconFrame, type IconProps } from './animated-icon'

export const PlusIcon = (props: IconProps) => (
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
        transition={{ type: 'spring', stiffness: 100, damping: 15 }}
        variants={{
          normal: {
            rotate: 0,
          },
          animate: {
            rotate: 180,
          },
        }}
        viewBox="0 0 24 24"
        width={size}
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M5 12h14" />
        <path d="M12 5v14" />
      </motion.svg>
    )}
  />
)
