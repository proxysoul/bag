import { ImageResponse } from '@cf-wasm/og/workerd'
import regular from '@fontsource/schibsted-grotesk/files/schibsted-grotesk-latin-400-normal.woff?inline'
import bold from '@fontsource/schibsted-grotesk/files/schibsted-grotesk-latin-600-normal.woff?inline'
import { catalogOf, overviewOf, pathOf, topicOf, type Topic } from '@/data/catalog'
import { lineUp } from '@/data/stats'
import { amount, kronor } from '@/lib/format'
import { LOGO } from '@/lib/logo'
import { joinPath, splitPath, strings, type Language } from '@/strings'
import { readSalaries } from './salaries'

const WIDTH = 1200
const HEIGHT = 630
const BARS = 300
const INK = '#17191c'
const QUIET = '#62686e'
const DARK = '#1f4fa3'
const SOFT = '#b4caef'
const GREY = '#a9b0b8'
const FOLDER = '/og'
const FILE = '.png'

export const cardPath = (topic: Topic, language: Language) => `${FOLDER}${joinPath(language, topic ? pathOf(topic) : '/all')}${FILE}`

const fontOf = async (source: string) => (await fetch(source)).arrayBuffer()

export async function card(request: Request, env: Env, context: ExecutionContext) {
  const { language, path } = splitPath(new URL(request.url).pathname.slice(FOLDER.length, -FILE.length))
  const text = strings[language ?? 'sv']
  const catalog = catalogOf(await readSalaries(env.DB), text)
  const topic = topicOf(path, catalog)
  const { label, salaries, summary, official } = overviewOf(topic, catalog)
  const written = summary.count > 0
  const line = written ? lineUp(salaries) : (official?.line ?? [])
  const pay = written ? summary.middle : (official?.middle ?? 0)
  const lower = written ? summary.lower : official?.lower
  const upper = written ? summary.upper : official?.upper
  const most = Math.max(1, ...line)
  const centre = (line.length - 1) / 2
  const colour = (index: number) => (!written ? GREY : Math.abs(index - centre) < 1 ? DARK : SOFT)
  const [normal, strong] = await Promise.all([fontOf(regular), fontOf(bold)])

  return ImageResponse.async(
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', padding: 64, boxSizing: 'border-box', background: '#eef3fb', color: INK, fontFamily: 'Schibsted' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 30 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 48, fontWeight: 600, letterSpacing: -1 }}>
          <svg width={72} height={72} viewBox={LOGO.box} fill="none">
            <path d={LOGO.handle} stroke={LOGO.yellow} strokeWidth={LOGO.strap} />
            <path d={LOGO.body} fill={LOGO.blue} />
            <path d={LOGO.band} fill={LOGO.yellow} />
            <path d={LOGO.front} stroke={LOGO.yellow} strokeWidth={LOGO.strap} />
          </svg>
          {text.name}
        </div>
        <span style={{ color: QUIET }}>pay.example.com</span>
      </div>
      <div style={{ display: 'flex', flex: 1, alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexDirection: 'column', width: 540 }}>
          <span style={{ fontSize: 50, fontWeight: 600, letterSpacing: -1, lineHeight: 1.1 }}>{label || text.title}</span>
          <span style={{ marginTop: 40, fontSize: 28, color: QUIET }}>{written ? text.normal : `${text.official} ${catalog.source?.name}`}</span>
          <span style={{ fontSize: 96, fontWeight: 600, letterSpacing: -3 }}>{kronor(pay)}</span>
          <span style={{ marginTop: 8, fontSize: 28 }}>{lower && upper ? text.half(amount(lower), amount(upper)) : ''}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, width: 470, height: BARS }}>
          {line.map((value, index) => (
            <div key={index} style={{ flex: 1, height: (value / most) * BARS, background: colour(index), borderRadius: '8px 8px 0 0' }} />
          ))}
        </div>
      </div>
    </div>,
    {
      width: WIDTH,
      height: HEIGHT,
      executionCtx: context,
      fonts: [
        { name: 'Schibsted', data: normal, weight: 400 },
        { name: 'Schibsted', data: strong, weight: 600 },
      ],
      headers: { 'cache-control': 'public, max-age=3600' },
    },
  )
}
