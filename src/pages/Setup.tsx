import { useEffect, useState, type FormEvent } from 'react'
import { api } from '../api/client'
import { formatKobo, nairaToKobo } from '../lib/money'

export function Setup() {
  const [progress, setProgress] = useState<any>(null)
  const [income, setIncome] = useState<any>(null)
  const [kyc, setKyc] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState('')
  const [employerName, setEmployerName] = useState('')
  const [monthlyNaira, setMonthlyNaira] = useState('')
  const [paydayDay, setPaydayDay] = useState('25')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const [progressData, incomeData, kycData] = await Promise.all([
        api.setupProgress(), api.income(), api.kycStatus(),
      ])
      setProgress(progressData)
      setIncome(incomeData)
      setKyc(kycData)
      if (incomeData) {
        setEmployerName(incomeData.employerName || '')
        setMonthlyNaira(String((incomeData.monthlyAmount || 0) / 100))
        setPaydayDay(String(incomeData.paydayDay || 25))
      }
    } catch (e: any) {
      setError(e.message || 'Could not load account setup')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const saveIncome = async (event: FormEvent) => {
    event.preventDefault()
    if (submitting) return
    setSubmitting(true)
    setError('')
    setSuccess('')
    try {
      const monthlyAmount = nairaToKobo(monthlyNaira)
      await api.upsertIncome({
        employerName,
        monthlyAmount,
        paydayDay: Number(paydayDay),
      })
      setSuccess('Salary income saved')
      await load()
    } catch (e: any) {
      setError(e.message || 'Could not save salary income')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <div className="state-card"><div className="spinner"></div><p>Loading account setup…</p></div>
  if (error && !progress) return <div className="state-card"><div className="state-icon">!</div><h2>Couldn’t load account setup</h2><p>{error}</p><button className="secondary-button" onClick={load}>Try again</button></div>

  const checklist = progress?.setupChecklist || progress?.checklist || []
  const percent = progress?.progress?.percent ?? progress?.percent ?? 0

  return (
    <>
      <div className="page-heading"><div><p className="eyebrow">ACCOUNT SETUP</p><h1>Complete your setup</h1></div></div>
      {success && <div className="alert success" role="status">{success}</div>}
      {error && <div className="alert error" role="alert">{error}</div>}
      <section className="dashboard-grid">
        <article className="panel-card">
          <div className="card-heading"><div><p className="eyebrow">PROGRESS</p><h2>{percent}% complete</h2></div></div>
          <div className="allocation-bar"><div style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}></div></div>
          {Array.isArray(checklist) && checklist.length > 0 ? (
            <div className="rules-list">
              {checklist.map((item: any, index: number) => (
                <div className="rule-row" key={item.key || item.id || index}>
                  <span className="priority">{item.completed ? '✓' : index + 1}</span>
                  <div className="rule-main"><strong>{item.label || item.title || item.name || 'Setup step'}</strong></div>
                  <span className={`status ${item.completed ? 'active' : 'paused'}`}>{item.completed ? 'Complete' : 'Pending'}</span>
                </div>
              ))}
            </div>
          ) : <div className="empty-inline"><p>No setup checklist is available.</p></div>}
        </article>
        <article className="panel-card">
          <div className="card-heading"><div><p className="eyebrow">KYC</p><h2>Identity verification</h2></div></div>
          <div className="next-split">
            <div className="progress-ring"><span>{kyc?.approved || kyc?.status === 'approved' ? '✓' : 'KYC'}</span></div>
            <div><p>Status</p><strong>{kyc?.status || 'Not started'}</strong></div>
          </div>
        </article>
      </section>
      <section className="panel-card">
        <div className="card-heading"><div><p className="eyebrow">SALARY INCOME SOURCE</p><h2>Expected monthly income</h2></div>{income && <strong>{formatKobo(income.monthlyAmount)}</strong>}</div>
        <form onSubmit={saveIncome}>
          <div className="form-grid">
            <label>Employer name<input value={employerName} onChange={e => setEmployerName(e.target.value)} required /></label>
            <label>Monthly salary (₦)<input type="number" min="0.01" step="0.01" value={monthlyNaira} onChange={e => setMonthlyNaira(e.target.value)} required /></label>
          </div>
          <label>Payday (day of month)<input type="number" min="1" max="31" value={paydayDay} onChange={e => setPaydayDay(e.target.value)} required /></label>
          <div className="modal-actions"><button className="primary-button" disabled={submitting}>{submitting ? 'Saving…' : 'Save income source'}</button></div>
        </form>
      </section>
    </>
  )
}
