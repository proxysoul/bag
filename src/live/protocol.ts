export type Score = { votes: number; data: number; app: number }

export type Viewers = {
  now: number
  visits: number
  countries: { code: string; visits: number }[]
  score: Score | null
}
