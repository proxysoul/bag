import { waitUntil } from 'cloudflare:workers'

type Kept<T> = { value: Promise<T>; until: number }

export function remember<T>(time: number, load: (db: D1Database) => Promise<T>) {
  let kept: Kept<T> | null = null
  const forget = () => {
    kept = null
  }
  const keep = (value: Promise<T>): Kept<T> => ({ value, until: Date.now() + time })

  const renew = async (db: D1Database, old: Kept<T>) => {
    const value = await load(db)
    if (kept === old) kept = keep(Promise.resolve(value))
  }

  const read = (db: D1Database) => {
    if (!kept) {
      kept = keep(load(db))
      kept.value.catch(forget)
    } else if (kept.until < Date.now()) {
      kept = keep(kept.value)
      waitUntil(renew(db, kept))
    }
    return kept.value
  }
  return { read, forget }
}
