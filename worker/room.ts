import { DurableObject } from 'cloudflare:workers'
import type { Viewers } from '@/live/protocol'
import { readScore } from './ratings'

const UNKNOWN = 'ZZ'

const countryOf = (request: Request) => {
  const code = request.headers.get('cf-ipcountry') ?? ''
  return /^[A-Z]{2}$/.test(code) && code !== 'XX' ? code : UNKNOWN
}

export class Room extends DurableObject<Env> {
  private score: Viewers['score'] = null

  constructor(state: DurableObjectState, env: Env) {
    super(state, env)
    state.storage.sql.exec('CREATE TABLE IF NOT EXISTS visits (code TEXT PRIMARY KEY, visits INTEGER NOT NULL)')
    state.blockConcurrencyWhile(async () => {
      this.score = await readScore(env.DB)
    })
  }

  override async fetch(request: Request) {
    if (request.headers.get('upgrade') !== 'websocket') return this.rated()
    if (!new URL(request.url).searchParams.has('again'))
      this.ctx.storage.sql.exec(
        'INSERT INTO visits VALUES (?, 1) ON CONFLICT (code) DO UPDATE SET visits = visits + 1',
        countryOf(request),
      )
    const { 0: client, 1: server } = new WebSocketPair()
    this.ctx.acceptWebSocket(server)
    this.tell()
    return new Response(null, { status: 101, webSocket: client })
  }

  private async rated() {
    this.score = await readScore(this.env.DB)
    this.tell()
    return new Response(null, { status: 204 })
  }

  override webSocketClose(socket: WebSocket) {
    this.tell(socket)
  }

  override webSocketError(socket: WebSocket) {
    this.tell(socket)
  }

  private tell(gone?: WebSocket) {
    const sockets = this.ctx.getWebSockets().filter((socket) => socket !== gone && socket.readyState === WebSocket.OPEN)
    const countries = this.ctx.storage.sql.exec<Viewers['countries'][number]>('SELECT code, visits FROM visits ORDER BY visits DESC').toArray()
    const viewers: Viewers = {
      now: sockets.length,
      visits: countries.reduce((sum, country) => sum + country.visits, 0),
      countries,
      score: this.score,
    }
    for (const socket of sockets) socket.send(JSON.stringify(viewers))
  }
}
