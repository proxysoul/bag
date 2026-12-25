import { LazyMotion } from 'motion/react'
import { App } from './app'
import { SalaryProvider } from './data/store'
import { splitPath, type Language } from './strings'
import { LanguageProvider } from './strings/language'
import type { Wire } from './data/types'

const features = () => import('./lib/motion-features').then((module) => module.default)

type Props = { wire: Wire; pathname: string; language: Language }

export function Root({ wire, pathname, language }: Props) {
  const { path, language: asked } = splitPath(pathname)
  return (
    <LazyMotion features={features} strict>
      <LanguageProvider language={language} inAddress={asked !== null}>
        <SalaryProvider wire={wire} path={path}>
          <App />
        </SalaryProvider>
      </LanguageProvider>
    </LazyMotion>
  )
}
