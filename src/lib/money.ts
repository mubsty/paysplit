export type MinorUnitAmount = number | string

export function toMinorUnits(value: MinorUnitAmount): bigint {
  const text = typeof value === 'number' ? value.toString() : value
  const [whole, fraction = ''] = text.trim().split('.')
  const cents = (fraction + '00').slice(0, 2)
  return BigInt(whole || '0') * 100n + BigInt(cents)
}

export function formatMoney(value: MinorUnitAmount, currency = '₦'): string {
  const minor = typeof value === 'string' && value.includes('.')
    ? toMinorUnits(value)
    : typeof value === 'number'
      ? toMinorUnits(value)
      : toMinorUnits(value)
  const absolute = minor < 0n ? -minor : minor
  const whole = absolute / 100n
  const fraction = (absolute % 100n).toString().padStart(2, '0')
  const formatted = whole.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return `${minor < 0n ? '-' : ''}${currency}${formatted}.${fraction}`
}

export function formatCompactMoney(value: MinorUnitAmount, currency = '₦'): string {
  const minor = toMinorUnits(value)
  const whole = minor / 100n
  if (whole >= 1_000_000n) return `${currency}${(whole / 1_000_000n).toString()}m`
  if (whole >= 1_000n) return `${currency}${(whole / 1_000n).toString()}k`
  return formatMoney(value, currency)
}

export function nairaToKobo(value: string | number): number {
  const text = typeof value === 'number' ? value.toFixed(2) : value.trim()
  const [whole, fraction = ''] = text.split('.')
  const cents = (fraction + '00').slice(0, 2)
  return Number((BigInt(whole || '0') * 100n) + BigInt(cents))
}

export function formatKobo(kobo: MinorUnitAmount, currency = '₦'): string {
  const minor = typeof kobo === 'number' ? BigInt(kobo) : BigInt(kobo || 0)
  const absolute = minor < 0n ? -minor : minor
  const whole = absolute / 100n
  const fraction = (absolute % 100n).toString().padStart(2, '0')
  const formatted = whole.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return `${minor < 0n ? '-' : ''}${currency}${formatted}.${fraction}`
}

export function formatCompactKobo(kobo: MinorUnitAmount, currency = '₦'): string {
  const minor = typeof kobo === 'number' ? BigInt(kobo) : BigInt(kobo || 0)
  const whole = minor / 100n
  if (whole >= 1_000_000n) return `${currency}${(whole / 1_000_000n).toString()}m`
  if (whole >= 1_000n) return `${currency}${(whole / 1_000n).toString()}k`
  return formatKobo(kobo, currency)
}
