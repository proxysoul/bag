import { LazyMotion } from 'motion/react'
import { App } from './app'
import { SalaryProvider } from './data/store'
import type { Wire } from './data/types'

const features = () => import('./lib/motion-features').then((module) => module.default)

export function Root({ wire, path }: { wire: Wire; path: string }) {
  return (
    <LazyMotion features={features} strict>
      <SalaryProvider wire={wire} path={path}>
        <App />
      </SalaryProvider>
    </LazyMotion>
  )
}
