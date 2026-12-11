const API_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '')
  || 'https://paysplit-be-dev-14573850302.europe-west1.run.app'

export class ApiError extends Error {
  status: number
  code?: string

  constructor(status: number, message: string, code?: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

function getToken() {
  return localStorage.getItem('paysplit_access_token')
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  headers.set('Accept', 'application/json')
  if (!(init.body instanceof FormData)) headers.set('Content-Type', 'application/json')
  const token = getToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)

  const response = await fetch(`${API_URL}${path}`, { ...init, headers }).catch(() => {
    throw new ApiError(0, 'Network unavailable. Check your connection and try again.')
  })
  const text = await response.text()
  let data: any = null
  if (text) {
    try { data = JSON.parse(text) } catch { data = { message: text } }
  }
  if (!response.ok) {
    const message = data?.message || data?.error || 'Something went wrong'
    throw new ApiError(response.status, Array.isArray(message) ? message.join(', ') : message, data?.code)
  }
  return data as T
}

export const api = {
  signup: (body: { firstName: string; lastName: string; email: string }) =>
    apiRequest<{ message: string }>('/api/v1/auth/signup', { method: 'POST', body: JSON.stringify(body) }),
  verifyEmail: (body: { email: string; code: string }) =>
    apiRequest<{ setupToken: string }>('/api/v1/auth/email/verify', { method: 'POST', body: JSON.stringify(body) }),
  resendCode: (email: string) =>
    apiRequest<{ resendAvailableInSeconds: number }>('/api/v1/auth/email/resend', { method: 'POST', body: JSON.stringify({ email }) }),
  setPassword: (body: { password: string; confirmPassword: string }, setupToken: string) =>
    fetch(`${API_URL}/api/v1/auth/password/set`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${setupToken}` }, body: JSON.stringify(body) }).then(async r => {
      const data = await r.json().catch(() => ({}))
      if (!r.ok) throw new ApiError(r.status, data.message || 'Could not create password', data.code)
      return data as { accessToken: string; onboarding: any }
    }),
  login: (body: { email: string; password: string; rememberMe?: boolean }) =>
    apiRequest<{ accessToken: string; user: any }>('/api/v1/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => apiRequest<any>('/api/v1/auth/me'),
  logout: () => apiRequest<any>('/api/v1/auth/logout', { method: 'POST' }),
  dashboard: () => apiRequest<any>('/api/v1/dashboard/summary'),
  setupProgress: () => apiRequest<any>('/api/v1/setup/progress'),
  income: () => apiRequest<any>('/api/v1/setup/income'),
  upsertIncome: (body: { employerName: string; monthlyAmount: number; paydayDay: number }) =>
    apiRequest<any>('/api/v1/setup/income', { method: 'PUT', body: JSON.stringify(body) }),
  wallets: () => apiRequest<any>('/api/v1/wallets'),
  beneficiaries: () => apiRequest<any>('/api/v1/beneficiaries'),
  splitRules: () => apiRequest<any>('/api/v1/split-rules'),
  splitSummary: () => apiRequest<any>('/api/v1/split-rules/summary'),
  createSplitRule: (body: any) => apiRequest<any>('/api/v1/split-rules', { method: 'POST', body: JSON.stringify(body) }),
  splitRuns: () => apiRequest<any>('/api/v1/split-runs'),
  runSplits: () => apiRequest<any>('/api/v1/split-runs', { method: 'POST' }),
  transactions: () => apiRequest<any>('/api/v1/transactions'),
  notifications: () => apiRequest<any>('/api/v1/notifications'),
  profile: () => apiRequest<any>('/api/v1/users/me/profile'),
  kycStatus: () => apiRequest<any>('/api/v1/kyc/status'),
  kycCountries: () => apiRequest<any>('/api/v1/kyc/countries'),
  kycProfile: (body: { countryCode: string; phoneNumber: string }) => apiRequest<any>('/api/v1/kyc/profile', { method: 'PUT', body: JSON.stringify(body) }),
  kycNigeria: (body: { method: string; idNumber: string }) => apiRequest<any>('/api/v1/kyc/identity/nigeria', { method: 'POST', body: JSON.stringify(body) }),
  kycInternational: (body: { documentType: string; front: string; back?: string }) => apiRequest<any>('/api/v1/kyc/identity/international', { method: 'POST', body: JSON.stringify(body) }),
  kycLiveness: (body: { selfie: string }) => apiRequest<any>('/api/v1/kyc/liveness', { method: 'POST', body: JSON.stringify(body) }),
  updatePersonalDetails: (body: { firstName?: string; lastName?: string; phoneNumber?: string }) => apiRequest<any>('/api/v1/users/me', { method: 'PATCH', body: JSON.stringify(body) }),
  changePassword: (body: any) => apiRequest<any>('/api/v1/auth/password/change', { method: 'POST', body: JSON.stringify(body) }),
  downloadTransactions: async () => {
    const token = getToken()
    const response = await fetch(`${API_URL}/api/v1/transactions/export`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
    if (!response.ok) throw new ApiError(response.status, 'Could not export statement')
    return response.blob()
  },
  walletCategories: () => apiRequest<any>('/api/v1/categories'),
  walletAccentColors: () => apiRequest<any>('/api/v1/wallets/accent-colors'),
  createWallet: (body: any) => apiRequest<any>('/api/v1/wallets', { method: 'POST', body: JSON.stringify(body) }),
  banks: () => apiRequest<any>('/api/v1/banks'),
  resolveBeneficiary: (body: { bankCode: string; accountNumber: string }) => apiRequest<any>('/api/v1/beneficiaries/resolve', { method: 'POST', body: JSON.stringify(body) }),
  createBeneficiary: (body: any) => apiRequest<any>('/api/v1/beneficiaries', { method: 'POST', body: JSON.stringify(body) }),
  notificationPreferences: () => apiRequest<any>('/api/v1/users/me/notification-preferences'),
  updateNotificationPreferences: (body: any) => apiRequest<any>('/api/v1/users/me/notification-preferences', { method: 'PUT', body: JSON.stringify(body) }),
  readNotification: (id: string) => apiRequest<any>(`/api/v1/notifications/${id}/read`, { method: 'POST' }),
  readAllNotifications: () => apiRequest<any>('/api/v1/notifications/read-all', { method: 'POST' }),
}
