const segmenter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  : null

export function initialGrapheme(value: string) {
  const trimmed = value.trim()
  if (!trimmed) return 'W'
  if (segmenter) {
    const first = segmenter.segment(trimmed)[Symbol.iterator]().next().value
    if (first) return first.segment.toLocaleUpperCase()
  }
  return Array.from(trimmed)[0]?.toLocaleUpperCase() ?? 'W'
}
