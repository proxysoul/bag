import { StrictMode } from 'react'
import { hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/schibsted-grotesk'
import type { Wire } from './data/types'
import { Root } from './root'
import './index.css'

const wire = JSON.parse(document.getElementById('wire')!.textContent!) as Wire

hydrateRoot(
  document.getElementById('root')!,
  <StrictMode>
    <Root wire={wire} path={location.pathname} />
  </StrictMode>,
)
