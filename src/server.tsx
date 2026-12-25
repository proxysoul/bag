import { renderToString } from 'react-dom/server'
import type { Wire } from './data/types'
import { Root } from './root'
import type { Language } from './strings'

export const render = (wire: Wire, href: string, language: Language) => renderToString(<Root wire={wire} href={href} language={language} />)
