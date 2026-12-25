import { useEffect, useState } from 'react'
import type { Viewers } from './protocol'

const RETRY = 3_000

export function useViewers() {
  const [viewers, setViewers] = useState<Viewers | null>(null)

  useEffect(() => {
    let socket: WebSocket
    let timer: ReturnType<typeof setTimeout>
    let open = true
    const connect = (again: boolean) => {
      const url = new URL(again ? '/api/live?again' : '/api/live', location.href)
      url.protocol = url.protocol.replace('http', 'ws')
      socket = new WebSocket(url)
      socket.onmessage = (event) => setViewers(JSON.parse(event.data as string) as Viewers)
      socket.onclose = () => {
        if (open) timer = setTimeout(() => connect(true), RETRY)
      }
    }
    connect(false)
    return () => {
      open = false
      clearTimeout(timer)
      socket.close()
    }
  }, [])

  return viewers
}
