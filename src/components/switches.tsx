import { AnimatePresence } from 'motion/react'
import * as motion from 'motion/react-m'
import { useLively } from '@/components/lively'
import { Button } from '@/components/ui/button'
import { MoonIcon } from '@/components/ui/moon'
import { SunIcon } from '@/components/ui/sun'
import { settle } from '@/lib/motion'
import { toggleTheme } from '@/lib/use-dark'
import { useLanguage } from '@/strings/language'

const square = 'size-10 shrink-0 max-[374px]:size-9 text-muted-foreground hover:text-foreground lg:size-9'

export function LanguageSwitch() {
  const { text, toggle } = useLanguage()
  return (
    <Button variant="ghost" size="icon" aria-label={`${text.switchTo}: ${text.switchLabel}`} onClick={toggle} className={`${square} overflow-hidden`}>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span key={text.switchTo} initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -16, opacity: 0 }} transition={settle}>
          {text.switchTo}
        </motion.span>
      </AnimatePresence>
    </Button>
  )
}

export function ThemeSwitch() {
  const { text } = useLanguage()
  const sun = useLively()
  const moon = useLively()
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={text.themeLabel}
      onClick={toggleTheme}
      onPointerEnter={() => {
        sun.play.onPointerEnter()
        moon.play.onPointerEnter()
      }}
      onPointerLeave={() => {
        sun.play.onPointerLeave()
        moon.play.onPointerLeave()
      }}
      className={square}
    >
      <SunIcon ref={sun.ref} size={18} className="hidden dark:block" />
      <MoonIcon ref={moon.ref} size={18} className="dark:hidden" />
    </Button>
  )
}
