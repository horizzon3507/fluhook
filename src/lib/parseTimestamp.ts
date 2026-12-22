// Check the source calendar day before Date can normalize it or apply a time zone.
export function parseTimestamp(value: string) {
  const text = value.trim()
  const day = /^\d{4}-\d{2}-\d{2}(?=T|$)/i.exec(text)?.[0]
  if (!day) return null
  const calendar = new Date(day)
  if (Number.isNaN(calendar.getTime()) || calendar.toISOString().slice(0, 10) !== day) return null
  const date = new Date(text)
  return Number.isNaN(date.getTime()) ? null : date
}
