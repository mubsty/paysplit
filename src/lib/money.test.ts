import { describe, expect, it } from 'vitest'
import { formatKobo, nairaToKobo } from './money'

describe('kobo money utilities', () => {
  it('converts naira input to exact kobo', () => {
    expect(nairaToKobo('600000')).toBe(60000000)
    expect(nairaToKobo('100000.50')).toBe(10000050)
  })

  it('formats API kobo values without floating-point arithmetic', () => {
    expect(formatKobo(60000000)).toBe('₦600,000.00')
    expect(formatKobo(300000)).toBe('₦3,000.00')
  })
})
