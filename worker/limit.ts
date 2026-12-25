const DAY = 10

export async function isTooMany(request: Request, limiter: RateLimit, action: string) {
  const today = new Date().toISOString().slice(0, DAY)
  const from = new TextEncoder().encode(`${today} ${action} ${request.headers.get('cf-connecting-ip')}`)
  const key = new Uint8Array(await crypto.subtle.digest('SHA-256', from)).toHex()
  const { success } = await limiter.limit({ key })
  return !success
}
