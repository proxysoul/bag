import { StrictMode } from 'react'
import { hydrateRoot } from 'react-dom/client'
import type { Wire } from './data/types'
import { Root } from './root'
import type { Language } from './strings'

function element(id: string) {
  const found = document.getElementById(id)
  if (!found) throw new Error(`#${id} is missing`)
  return found
}

const RELOADED = 'reloaded'
const PAUSE = 10_000

addEventListener('vite:preloadError', () => {
  if (Date.now() - Number(sessionStorage.getItem(RELOADED)) < PAUSE) return
  sessionStorage.setItem(RELOADED, String(Date.now()))
  location.reload()
})

function start() {
  const wire = JSON.parse(element('wire').textContent) as Wire
  hydrateRoot(
    element('root'),
    <StrictMode>
      <Root wire={wire} href={location.pathname + location.search} language={document.documentElement.lang as Language} />
    </StrictMode>,
  )
}

const isLeaving = document.documentElement.hidden
if (!isLeaving) start()
