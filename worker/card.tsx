import { ImageResponse } from '@cf-wasm/og/workerd'
import regular from '@fontsource/schibsted-grotesk/files/schibsted-grotesk-latin-400-normal.woff?inline'
import bold from '@fontsource/schibsted-grotesk/files/schibsted-grotesk-latin-600-normal.woff?inline'
import { readAddress } from '@/data/address'
import { answerOf, converter, rateOf, type Spot, spotsOf } from '@/data/answer'
import { readCard, type Shape } from '@/data/card-address'
import { catalogOf, withAdded } from '@/data/catalog'
import { type Currency, KRONA } from '@/data/types'
import { moneyIn, signOf } from '@/lib/format'
import { LOGO } from '@/lib/logo'
import { splitPath, strings } from '@/strings'
import { added } from './added'
import { salaries } from './salaries'

const SIZES: Record<Shape, { width: number; height: number; pad: number; column: number; bars: { width: number; height: number; gap: number; text: number } }> =
  {
    wide: { width: 1200, height: 630, pad: 60, column: 530, bars: { width: 520, height: 330, gap: 6, text: 17 } },
    tall: { width: 1080, height: 1350, pad: 72, column: 936, bars: { width: 936, height: 520, gap: 10, text: 23 } },
  }
const HEAD = 1.25
const INK = '#17191c'
const QUIET = '#5a6066'
const MARK = '#c2410c'
const DARK = '#1f4fa3'
const SOFT = '#b4caef'
const GREY = '#a9b0b8'

const GAPS = { tall: 72, wide: 32 }
const ROOMY = 6

const widthOf = (character: string) => (/[A-Z]/.test(character) ? 0.8 : /[\s.,]/.test(character) ? 0.28 : 0.56)
const fit = (value: string, most: number, room: number) =>
  Math.min(
    most,
    Math.floor(
      room /
        Math.max(
          1,
          [...value].reduce((sum, character) => sum + widthOf(character), 0),
        ),
    ),
  )

const drawnSign = (sign: string, currency: Currency) => (/^[A-Za-z$£¥€]+$/.test(sign) ? sign : currency)

const fontOf = async (source: string) => (await fetch(source)).arrayBuffer()

const Logo = ({ size }: { size: number }) => (
  <svg aria-hidden="true" width={size} height={size} viewBox={LOGO.box} fill="none">
    <path d={LOGO.handle} stroke={LOGO.yellow} strokeWidth={LOGO.strap} />
    <path d={LOGO.body} fill={LOGO.blue} />
    <path d={LOGO.band} fill={LOGO.yellow} />
    <path d={LOGO.front} stroke={LOGO.yellow} strokeWidth={LOGO.strap} />
  </svg>
)

const Person = ({ size, fill }: { size: number; fill: string }) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill={fill}>
    <circle cx={12} cy={8} r={5.5} />
    <path d="M2 24a10 10 0 0 1 20 0z" />
  </svg>
)

export async function card(request: Request, env: Env, context: ExecutionContext) {
  const url = new URL(request.url)
  const { shape, address } = readCard(url)
  const text = strings[splitPath(address.split('?')[0]).language ?? 'sv']
  const { wire, details } = await salaries.read(env.DB)
  const base = catalogOf(wire, text)
  const { filters, period, tax, currency, also, added: showAdded, pay: mine } = readAddress(address, base, KRONA)
  const catalog = showAdded ? withAdded(base, await added.read(env.DB)) : base
  const answer = answerOf(catalog, filters, text, (code) => details.get(code) ?? null)
  const rate = rateOf(catalog.rates, currency)
  const { convert } = converter(period, tax, rate)
  const moneyOf = (code: Currency) => moneyIn(text.code, code, rateOf(catalog.rates, code), period, drawnSign(signOf(text.code, code), code))
  const money = moneyOf(currency)
  const alsoIn = (krona: number) => also.map((code) => moneyOf(code).full(converter(period, tax, rateOf(catalog.rates, code)).convert(krona)))
  const { pay, lower, upper, line, searched, label, place, official, area, rankOf, centre } = answer
  const spots = spotsOf(line, mine, centre)
  const most = Math.max(1, ...spots.map((spot) => spot.pay))
  const { width, height, pad, column, bars } = SIZES[shape]
  const tall = shape === 'tall'
  const normalPay = money.full(convert(pay))
  const minePay = mine ? money.full(convert(mine)) : ''
  const gap = GAPS[shape]
  const isBeside = tall || also.length > 0
  const both = isBeside ? fit(normalPay + minePay, tall ? 84 : 62, column - gap) : Math.min(fit(normalPay, 62, column), fit(minePay, 62, column))
  const roomEach = mine ? (column - gap) / 2 : column
  const alsoSize = ALSO[shape]
  const room = bars.text * (HEAD * 2 + 1.1)
  const each = (bars.width - bars.gap * (spots.length - 1)) / Math.max(spots.length, 1)
  const fillOf = (spot: Spot) => (spot.mine ? MARK : spot.middle ? DARK : SOFT)
  const unit = [period === 'year' ? text.year : text.month, tax === 'after' ? text.after : text.before].join(' · ').toLowerCase()
  const heading = searched ? [label, place].filter((part, index) => part && (index === 0 || part !== label)).join(', ') : text.title
  const [normal, strong] = await Promise.all([fontOf(regular), fontOf(bold)])

  return ImageResponse.async(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: pad,
        boxSizing: 'border-box',
        background: '#eef3fb',
        color: INK,
        fontFamily: 'Schibsted',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 46, fontWeight: 600, letterSpacing: -1 }}>
          <Logo size={68} />
          {text.name}
        </div>
        <span style={{ fontSize: 28, color: QUIET }}>{url.host}</span>
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: tall ? 'column' : 'row',
          alignItems: tall ? 'flex-start' : 'flex-end',
          justifyContent: 'space-between',
          gap: tall ? 56 : 0,
          width: '100%',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', width: column }}>
          <span style={{ fontSize: tall ? 64 : 46, fontWeight: 600, letterSpacing: -1.5, lineHeight: 1.1 }}>{heading}</span>
          <div style={{ display: 'flex', flexDirection: isBeside ? 'row' : 'column', gap: isBeside ? gap : 14, marginTop: tall ? 44 : 26 }}>
            <Figure
              label={official ? `${area ? text.averagePay : text.normal}, ${text.scb} ${official.year}` : text.normal}
              value={normalPay}
              size={mine ? both : fit(normalPay, tall ? 116 : 92, column)}
              also={alsoIn(pay)}
              alsoSize={alsoSize}
              room={roomEach}
              colour={INK}
            />
            {mine && <Figure label={text.cardMine} value={minePay} size={both} also={alsoIn(mine)} alsoSize={alsoSize} room={roomEach} colour={MARK} />}
          </div>
          <span style={{ marginTop: tall ? 26 : 14, fontSize: tall ? 32 : 25, color: mine ? MARK : INK }}>
            {mine ? text.cardBelow(text.rank(rankOf(mine))) : lower && upper ? text.half(money.first(convert(lower)), money.full(convert(upper))) : ''}
          </span>
          <span style={{ marginTop: 6, fontSize: tall ? 28 : 22, color: QUIET }}>{unit}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-end', gap: bars.gap, width: bars.width, height: bars.height, borderBottom: `2px solid ${GREY}` }}>
          {spots.map((spot) => (
            <div key={spot.key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: each, color: spot.mine ? MARK : INK }}>
              <span style={{ fontSize: bars.text, fontWeight: 600 }}>
                {tall && period === 'month' && money.amount(convert(pay)).length <= ROOMY ? money.amount(convert(spot.pay)) : money.short(convert(spot.pay))}
              </span>
              <Person size={bars.text * HEAD} fill={spot.mine ? MARK : INK} />
              <div
                style={{ marginTop: 3, width: each, height: (spot.pay / most) * (bars.height - room), background: fillOf(spot), borderRadius: '8px 8px 0 0' }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>,
    {
      width,
      height,
      executionCtx: context,
      fonts: [
        { name: 'Schibsted', data: normal, weight: 400 },
        { name: 'Schibsted', data: strong, weight: 600 },
      ],
      headers: { 'cache-control': mine ? 'private, no-store' : 'public, max-age=3600' },
    },
  )
}

type FigureProps = { label: string; value: string; size: number; colour: string; also: string[]; alsoSize: number; room: number }

const ALSO = { tall: 38, wide: 27 }

function Figure({ label, value, size, colour, also, alsoSize, room }: FigureProps) {
  const fontSize = Math.min(...also.map((line) => fit(line, alsoSize, room)))
  return (
    <div style={{ display: 'flex', flexDirection: 'column', color: colour }}>
      <span style={{ fontSize: 26, color: colour === INK ? QUIET : colour }}>{label}</span>
      <span style={{ fontSize: size, fontWeight: 600, letterSpacing: size * -0.03, lineHeight: 1.1 }}>{value}</span>
      {also.map((line) => (
        <span key={line} style={{ marginTop: 4, fontSize, lineHeight: 1.2 }}>
          {line}
        </span>
      ))}
    </div>
  )
}
