import { LazyMotion } from 'motion/react'
import { App } from './app'
import { SalaryProvider } from './data/store'
import { splitPath, type Language } from './strings'
import { LanguageProvider } from './strings/language'
import type { Wire } from './data/types'

const features = () => import('./lib/motion-features').then((module) => module.default)

type Props = { wire: Wire; href: string; language: Language }

export function Root({ wire, href, language }: Props) {
  const { language: asked } = splitPath(new URL(href, 'https://bag').pathname)
  return (
    <LazyMotion features={features} strict>
      <LanguageProvider language={language} inAddress={asked !== null}>
        <SalaryProvider wire={wire} href={href}>
          <App />
        </SalaryProvider>
      </LanguageProvider>
    </LazyMotion>
  )
}
