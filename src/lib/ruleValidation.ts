export type RuleAllocationMethod = 'Fix Amount (₦)' | 'Percentage (%)'

export interface RuleDraft {
  name: string
  priority: number
  destinationType: 'Move to Wallet' | 'Send to Beneficiary'
  walletId?: string
  beneficiaryId?: string
  method: RuleAllocationMethod
  value: number
  status?: 'active' | 'paused'
}

export function validateRule(draft: RuleDraft, monthlySalaryKobo: number, existingRules: RuleDraft[] = []) {
  const errors: Record<string, string> = {}
  if (!draft.name.trim()) errors.name = 'Rule name is required'
  if (!Number.isInteger(draft.priority) || draft.priority < 1 || draft.priority > 100) {
    errors.priority = 'Priority must be from 1 to 100'
  }
  if (draft.destinationType === 'Move to Wallet' && !draft.walletId) errors.destination = 'Choose a wallet'
  if (draft.destinationType === 'Send to Beneficiary' && !draft.beneficiaryId) errors.destination = 'Choose a beneficiary'
  if (!draft.value || !Number.isFinite(draft.value) || draft.value <= 0) {
    errors.value = 'Enter an amount greater than zero'
  }
  if (draft.method === 'Percentage (%)' && draft.value > 100) {
    errors.value = 'Percentage cannot exceed 100%' 
  }
  if (draft.method === 'Percentage (%)' && !/^\d+(\.\d{1,2})?$/.test(String(draft.value))) {
    errors.value = 'Use no more than 2 decimal places'
  }

  const ownValue = draft.method === 'Fix Amount (₦)' ? draft.value : monthlySalaryKobo * draft.value / 100
  const total = existingRules.reduce((sum, rule) => {
    const allocated = rule.method === 'Fix Amount (₦)' ? rule.value : monthlySalaryKobo * rule.value / 100
    return sum + allocated
  }, 0) + ownValue

  if (!errors.value && total > monthlySalaryKobo) {
    errors.value = 'Rules cannot allocate more than the monthly salary'
  }

  return { errors, allocatedKobo: ownValue, isValid: Object.keys(errors).length === 0 }
}
