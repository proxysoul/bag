import { useSalaries } from '@/data/store'
import { LOGO } from '@/lib/logo'
import { useText } from '@/strings/language'

const stroke = { stroke: LOGO.yellow, pathLength: 1, strokeDasharray: 1 }

export function Logo() {
  const text = useText()
  const { newest } = useSalaries()
  return (
    <a href="/" className="group/logo flex items-center gap-2 sm:gap-2.5">
      <span className="origin-top group-hover/logo:animate-swing">
        <svg
          key={newest}
          aria-hidden="true"
          viewBox={LOGO.box}
          width={36}
          height={36}
          className="size-8 animate-drop overflow-visible sm:size-9"
          fill="none"
          strokeWidth={LOGO.strap}
        >
          <path d={LOGO.handle} {...stroke} className="animate-draw [animation-delay:350ms]" />
          <path d={LOGO.body} fill={LOGO.blue} />
          <path d={LOGO.band} fill={LOGO.yellow} className="origin-left animate-stretch [animation-delay:150ms] [transform-box:fill-box]" />
          <path d={LOGO.front} {...stroke} className="animate-draw" />
        </svg>
      </span>
      <span className="text-xl font-semibold max-[374px]:hidden sm:text-2xl tracking-tight">{text.name}</span>
    </a>
  )
}
