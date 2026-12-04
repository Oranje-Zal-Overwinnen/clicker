import { describe, expect, it } from 'vitest'
import { formatNumber } from './format'

describe('formatNumber', () => {
  it('formatteert grote getallen', () => {
    expect(formatNumber(1234)).toBe('1.23k')
    expect(formatNumber(1_500_000)).toBe('1.5M')
    expect(formatNumber(2_000_000_000)).toBe('2B')
    expect(formatNumber(1_000_000_000_000)).toBe('1T')
  })

  it('laat kleine getallen ongewijzigd', () => {
    expect(formatNumber(0)).toBe('0')
    expect(formatNumber(42)).toBe('42')
    expect(formatNumber(1234.567)).toBe('1.23k')
  })

  it('handelt negatieve en ongeldige waarden', () => {
    expect(formatNumber(-1234)).toBe('-1.23k')
    expect(formatNumber(Number.NaN)).toBe('0')
  })
})
