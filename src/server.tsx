import { renderToString } from 'react-dom/server'
import type { Wire } from './data/types'
import { Root } from './root'

export const render = (wire: Wire, path: string) => renderToString(<Root wire={wire} path={path} />)
