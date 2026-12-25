import type { Region } from '@db/schema'

export const AREAS = ['SE11', 'SE12', 'SE21', 'SE22', 'SE23', 'SE31', 'SE32', 'SE33'] as const
export type Area = (typeof AREAS)[number]

const AREA_OF: Record<Exclude<Region, 'abroad'>, Area> = {
  stockholm: 'SE11',
  uppsala: 'SE12',
  sodermanland: 'SE12',
  ostergotland: 'SE12',
  orebro: 'SE12',
  vastmanland: 'SE12',
  jonkoping: 'SE21',
  kronoberg: 'SE21',
  kalmar: 'SE21',
  gotland: 'SE21',
  blekinge: 'SE22',
  skane: 'SE22',
  halland: 'SE23',
  vastra_gotaland: 'SE23',
  varmland: 'SE31',
  dalarna: 'SE31',
  gavleborg: 'SE31',
  vasternorrland: 'SE32',
  jamtland: 'SE32',
  vasterbotten: 'SE33',
  norrbotten: 'SE33',
}

export const areaOf = (region: string | null) => (AREA_OF as Record<string, Area | undefined>)[region ?? ''] ?? null
