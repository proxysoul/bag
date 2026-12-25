import { renderToString } from 'react-dom/server'
import type { Wire } from './data/types'
import { Root } from './root'
import type { Language } from './strings'

export const render = (wire: Wire, pathname: string, language: Language) =>
  renderToString(<Root wire={wire} pathname={pathname} language={language} />)
