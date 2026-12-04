const UNITS = [
  { value: 1e12, suffix: 'T' },
  { value: 1e9, suffix: 'B' },
  { value: 1e6, suffix: 'M' },
  { value: 1e3, suffix: 'k' },
]

/** Formatteert grote getallen als 1.23k, 1.5M, 2B. */
export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return '0'

  const sign = value < 0 ? '-' : ''
  const absolute = Math.abs(value)

  for (const { value: threshold, suffix } of UNITS) {
    if (absolute >= threshold) {
      const scaled = absolute / threshold
      const digits = scaled < 10 ? 2 : scaled < 100 ? 1 : 0
      return `${sign}${Number(scaled.toFixed(digits))}${suffix}`
    }
  }

  return `${sign}${Number(absolute.toFixed(2))}`
}
