import { StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/schibsted-grotesk'
import { App } from './app'
import { SalaryProvider } from './data/store'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Suspense>
      <SalaryProvider>
        <App />
      </SalaryProvider>
    </Suspense>
  </StrictMode>,
)
