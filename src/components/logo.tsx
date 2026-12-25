import * as motion from 'motion/react-m'
import { useSalaries } from '@/data/store'
import { LOGO } from '@/lib/logo'
import { useText } from '@/strings/language'

const draw = { duration: 0.7, ease: [0.22, 1, 0.36, 1] } as const

export function Logo() {
  const text = useText()
  const { newest } = useSalaries()
  return (
    <motion.a href="/" className="flex items-center gap-2 sm:gap-2.5" initial="rest" whileHover="swing">
      <motion.svg
        key={newest}
        viewBox={LOGO.box}
        width={36}
        height={36}
        className="size-8 origin-top sm:size-9 overflow-visible"
        fill="none"
        strokeWidth={LOGO.strap}
        initial={{ y: -10 }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', stiffness: 380, damping: 14 }}
        variants={{ rest: { rotate: 0 }, swing: { rotate: [0, -11, 8, -4, 0], transition: { duration: 0.9 } } }}
      >
        <motion.path d={LOGO.handle} stroke={LOGO.yellow} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ ...draw, delay: 0.55 }} />
        <path d={LOGO.body} fill={LOGO.blue} />
        <motion.path
          d={LOGO.band}
          fill={LOGO.yellow}
          className="origin-left"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ ...draw, delay: 0.25 }}
        />
        <motion.path d={LOGO.front} stroke={LOGO.yellow} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ ...draw, delay: 0.15 }} />
      </motion.svg>
      <span className="text-xl font-semibold max-[374px]:hidden sm:text-2xl tracking-tight">{text.name}</span>
    </motion.a>
  )
}
