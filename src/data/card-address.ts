export type Shape = 'wide' | 'tall'

const FOLDER = '/og'
const FILE = '.png'
const HOME = 'home'

export function cardOf(address: string, shape: Shape) {
  const [path, query] = address.split('?')
  const [, language, ...rest] = path.split('/')
  return `${FOLDER}/${shape}/${[language, ...(rest.length ? rest : [HOME])].join('/')}${FILE}${query ? `?${query}` : ''}`
}

export function readCard({ pathname, search }: URL): { shape: Shape; address: string } {
  const [shape, ...rest] = pathname.slice(FOLDER.length + 1, -FILE.length).split('/')
  return { shape: shape === 'tall' ? 'tall' : 'wide', address: `/${rest.filter((part) => part !== HOME).join('/')}${search}` }
}
