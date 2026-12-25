import createGlobe, { type COBEOptions } from 'cobe'
import { AnimatePresence } from 'motion/react'
import * as motion from 'motion/react-m'
import { type CSSProperties, type PointerEvent, useEffect, useEffectEvent, useRef } from 'react'
import { Flag } from '@/components/flag'
import { settle } from '@/lib/motion'
import { useDark } from '@/lib/use-dark'
import places from '@/live/places.json'
import type { Viewers } from '@/live/protocol'

const SIZE = 460
const SWEDEN = 15
const TILT = 0.85
const SWING = 0.55
const PACE = 0.00022
const TURN = 0.006

type Place = [latitude: number, longitude: number]
const placeOf = (code: string) => (places as unknown as Record<string, Place | undefined>)[code]

const facing = (longitude: number) => Math.PI * 1.5 - (longitude * Math.PI) / 180

type Look = Pick<COBEOptions, 'baseColor' | 'mapColor' | 'markerColor' | 'glowColor' | 'dark'>
const LIGHT: Look = { baseColor: [0.93, 0.95, 0.985], mapColor: [0.48, 0.6, 0.82], markerColor: [0.12, 0.31, 0.64], glowColor: [1, 1, 1], dark: 0 }
const DARK: Look = { baseColor: [0.11, 0.13, 0.17], mapColor: [0.36, 0.48, 0.7], markerColor: [0.53, 0.68, 0.94], glowColor: [0.1, 0.1, 0.1], dark: 1 }

export default function Globe({ countries }: { countries: Viewers['countries'] }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const turned = useRef(0)
  const held = useRef<number>(null)
  const dark = useDark()
  const seen = countries.flatMap(({ code, visits }) => {
    const location = placeOf(code)
    return location ? [{ code, visits, location }] : []
  })
  const markersNow = useEffectEvent(() => seen.map(({ code, location }) => ({ id: code, location, size: 0.02 })))

  useEffect(() => {
    const element = canvas.current
    if (!element) return
    const globe = createGlobe(element, {
      devicePixelRatio,
      width: SIZE,
      height: SIZE,
      phi: facing(SWEDEN),
      theta: TILT,
      diffuse: 1,
      shading: 0,
      mapSamples: 18_000,
      mapBrightness: 2,
      mapFade: 0.25,
      markerElevation: 0,
      ...(dark ? DARK : LIGHT),
    })
    let frame = 0
    const turn = (now: number) => {
      globe.update({ phi: facing(SWEDEN) + Math.sin(now * PACE) * SWING + turned.current, markers: markersNow() })
      frame = requestAnimationFrame(turn)
    }
    frame = requestAnimationFrame(turn)
    return () => {
      cancelAnimationFrame(frame)
      globe.destroy()
    }
  }, [dark])

  const drag = (event: PointerEvent) => {
    if (held.current === null) return
    turned.current += (event.clientX - held.current) * TURN
    held.current = event.clientX
  }

  return (
    <div
      className="relative size-full cursor-grab touch-pan-y active:cursor-grabbing"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        held.current = event.clientX
      }}
      onPointerMove={drag}
      onPointerUp={() => (held.current = null)}
      onPointerCancel={() => (held.current = null)}
    >
      <canvas ref={canvas} className="size-full" />
      <AnimatePresence>
        {seen.toReversed().map(({ code, visits }) => (
          <div
            key={code}
            className="pointer-events-none absolute size-5 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-300"
            style={
              { positionAnchor: `--cobe-${code}`, top: 'anchor(center)', left: 'anchor(center)', opacity: `var(--cobe-visible-${code}, 0)` } as CSSProperties
            }
          >
            <span className="absolute inset-0 animate-ping rounded-full bg-chart opacity-50 [animation-duration:2.4s]" />
            <motion.span
              key={visits}
              className="relative block size-5 rounded-full border-2 border-background shadow-sm"
              initial={{ scale: 1.7 }}
              animate={{ scale: 1 }}
              transition={settle}
            >
              <Flag code={code} className="size-full" />
            </motion.span>
          </div>
        ))}
      </AnimatePresence>
    </div>
  )
}
