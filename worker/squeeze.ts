export function squeeze(request: Request, response: Response) {
  const accepted = request.cf?.clientAcceptEncoding
  if (typeof accepted !== 'string' || !/\bgzip\b/.test(accepted) || !response.body) return response
  const headers = new Headers(response.headers)
  headers.set('content-encoding', 'gzip')
  headers.append('vary', 'accept-encoding')
  return new Response(response.body.pipeThrough(new CompressionStream('gzip')), { status: response.status, headers, encodeBody: 'manual' })
}
