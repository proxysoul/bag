import { StrictMode } from 'react'
import { hydrateRoot } from 'react-dom/client'
import type { Wire } from './data/types'
import type { Language } from './strings'
import { Root } from './root'

const wire = JSON.parse(document.getElementById('wire')!.textContent!) as Wire

hydrateRoot(
  document.getElementById('root')!,
  <StrictMode>
    <Root wire={wire} href={location.pathname + location.search} language={document.documentElement.lang as Language} />
  </StrictMode>,
)
