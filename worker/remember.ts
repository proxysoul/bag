export function remember<T>(time: number, load: (db: D1Database) => Promise<T>) {
  let kept: { value: Promise<T>; until: number } | null = null
  const forget = () => {
    kept = null
  }
  const read = (db: D1Database) => {
    if (!kept || kept.until < Date.now()) {
      kept = { value: load(db), until: Date.now() + time }
      kept.value.catch(forget)
    }
    return kept.value
  }
  return { read, forget }
}
