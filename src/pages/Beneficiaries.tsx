import { useEffect, useState, type FormEvent } from 'react'
import { api } from '../api/client'

export function Beneficiaries() {
  const [items, setItems] = useState<any[]>([])
  const [banks, setBanks] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [bankCode, setBankCode] = useState('')
  const [accountNumber, setAccountNumber] = useState('')
  const [accountName, setAccountName] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [narration, setNarration] = useState('')

  const load = async () => {
    setLoading(true); setError('')
    try {
      const [beneficiaryData, bankData, categoryData] = await Promise.all([api.beneficiaries(), api.banks(), api.walletCategories()])
      setItems(Array.isArray(beneficiaryData) ? beneficiaryData : beneficiaryData?.items || beneficiaryData?.data || [])
      setBanks(Array.isArray(bankData) ? bankData : bankData?.items || bankData?.data || [])
      const categoryItems = Array.isArray(categoryData) ? categoryData : categoryData?.items || categoryData?.data || []
      setCategories(categoryItems)
    } catch (e: any) { setError(e.message || 'Could not load beneficiaries') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const resolveAccount = async (nextAccount: string) => {
    setAccountNumber(nextAccount)
    setAccountName('')
    if (nextAccount.length === 10 && bankCode) {
      try {
        const resolved = await api.resolveBeneficiary({ bankCode, accountNumber: nextAccount })
        setAccountName(resolved?.accountName || resolved?.name || '')
      } catch { setAccountName('') }
    }
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (submitting) return
    setSubmitting(true); setFormError('')
    try {
      await api.createBeneficiary({ bankCode, accountNumber, categoryId, narration: narration || undefined })
      setShowForm(false); setBankCode(''); setAccountNumber(''); setAccountName(''); setCategoryId(''); setNarration(''); await load()
    } catch (e: any) { setFormError(e.message || 'Could not add beneficiary') }
    finally { setSubmitting(false) }
  }

  if (loading) return <div className="state-card"><div className="spinner"></div><p>Loading beneficiaries…</p></div>
  if (error) return <div className="state-card"><div className="state-icon">!</div><h2>Couldn’t load beneficiaries</h2><p>{error}</p><button className="secondary-button" onClick={load}>Try again</button></div>

  return (
    <>
      <div className="page-heading"><div><p className="eyebrow">RECIPIENTS</p><h1>Beneficiaries</h1></div><button className="primary-button small" onClick={() => setShowForm(true)}>Add beneficiary</button></div>
      {items.length === 0 ? <div className="empty-card"><span className="empty-icon">◎</span><h2>No beneficiaries yet</h2><p>Add someone to send recurring salary splits to.</p><button className="secondary-button" onClick={() => setShowForm(true)}>Add first beneficiary</button></div> : <section className="panel-card data-table"><div className="data-table-head"><strong>Beneficiary</strong><strong>Account</strong><strong>Status</strong></div>{items.map((beneficiary: any) => <div className="data-table-row" key={beneficiary.id}><div><strong>{beneficiary.accountName || beneficiary.name || 'Beneficiary'}</strong><span>{beneficiary.categoryName || beneficiary.category?.name || 'Recipient'}</span></div><strong>{beneficiary.accountNumber ? `•••• ${String(beneficiary.accountNumber).slice(-4)}` : '—'}</strong><span className={`status ${beneficiary.status === 'paused' ? 'paused' : 'active'}`}>{beneficiary.status || 'active'}</span></div>)}</section>}
      {showForm && <div className="modal-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setShowForm(false) }}><form className="modal-card" onSubmit={submit} role="dialog" aria-modal="true"><div className="modal-heading"><div><p className="eyebrow">NEW RECIPIENT</p><h2>Add beneficiary</h2></div><button type="button" className="icon-button" onClick={() => setShowForm(false)} aria-label="Close">×</button></div>{formError && <div className="alert error" role="alert">{formError}</div>}<label>Bank name<select value={bankCode} onChange={e => setBankCode(e.target.value)} required><option value="">Select bank</option>{banks.map((bank: any) => <option key={bank.code || bank.id} value={bank.code || bank.id}>{bank.name}</option>)}</select></label><label>Account number<input inputMode="numeric" maxLength={10} value={accountNumber} onChange={e => resolveAccount(e.target.value.replace(/\D/g,''))} required /></label>{accountName && <div className="alert success" role="status">Account name: {accountName}</div>}<label>Category<select value={categoryId} onChange={e => setCategoryId(e.target.value)} required><option value="">Select category</option>{categories.map((category: any) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label><label>Narration (optional)<input value={narration} onChange={e => setNarration(e.target.value)} /></label><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setShowForm(false)}>Cancel</button><button className="primary-button" disabled={submitting}>{submitting ? 'Adding…' : 'Add beneficiary'}</button></div></form></div>}
    </>
  )
}
