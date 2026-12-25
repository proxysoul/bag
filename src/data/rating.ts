export const BEST = 5
export const SCORES = Array.from({ length: BEST }, (_, place) => place + 1)

export type Rating = { data: number; app: number }
