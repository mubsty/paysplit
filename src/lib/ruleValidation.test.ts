import { describe, expect, it } from 'vitest'
import { validateRule, type RuleDraft } from './ruleValidation'

const fixedRule: RuleDraft = { name: 'Savings', priority: 1, destinationType: 'Move to Wallet', walletId: 'wallet-1', method: 'Fix Amount (₦)', value: 20000000 }

describe('split rule validation', () => {
  it('accepts rules that fit within salary', () => {
    const result = validateRule(fixedRule, 60000000)
    expect(result.isValid).toBe(true)
  })

  it('rejects fixed allocation above remaining salary', () => {
    const result = validateRule(fixedRule, 60000000, [{ ...fixedRule, value: 50000000 }])
    expect(result.isValid).toBe(false)
    expect(result.errors.value).toContain('more than')
  })

  it('rejects percentage above 100', () => {
    const result = validateRule({ ...fixedRule, method: 'Percentage (%)', value: 101 }, 60000000)
    expect(result.isValid).toBe(false)
  })

  it('requires a destination', () => {
    const result = validateRule({ ...fixedRule, walletId: undefined }, 60000000)
    expect(result.errors.destination).toBe('Choose a wallet')
  })
})
