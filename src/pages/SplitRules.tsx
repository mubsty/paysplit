import { useEffect, useState, type FormEvent } from 'react'
import { api } from '../api/client'
import { formatKobo, nairaToKobo } from '../lib/money'
import { validateRule, type RuleDraft } from '../lib/ruleValidation'

export function SplitRules() {
  const [rules, setRules] = useState<any[]>([])
  const [summary, setSummary] = useState<any>(null)
  const [wallets, setWallets] = useState<any[]>([])
  const [beneficiaries, setBeneficiaries] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<Record<string,string>>({})
  const [draft, setDraft] = useState<RuleDraft>({ name:'', priority:1, destinationType:'Move to Wallet', method:'Fix Amount (₦)', value:0 })
  const [fixedNaira, setFixedNaira] = useState('')

  const load = async () => {
    setLoading(true); setError('')
    try {
      const [ruleData, summaryData, walletData, beneficiaryData] = await Promise.all([api.splitRules(), api.splitSummary(), api.wallets(), api.beneficiaries()])
      setRules(Array.isArray(ruleData) ? ruleData : ruleData?.items || ruleData?.data || [])
      setSummary(summaryData)
      setWallets(Array.isArray(walletData) ? walletData : walletData?.items || walletData?.data || [])
      setBeneficiaries(Array.isArray(beneficiaryData) ? beneficiaryData : beneficiaryData?.items || beneficiaryData?.data || [])
    } catch (e:any) { setError(e.message || 'Could not load split rules') }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const submit = async (event: FormEvent) => {
    event.preventDefault(); if (submitting) return
    const monthlySalary = summary?.monthlySalaryKobo ?? summary?.monthlySalary ?? 0
    const value = draft.method === 'Fix Amount (₦)' ? nairaToKobo(fixedNaira) : draft.value
    const candidate = { ...draft, value }
    const result = validateRule(candidate, monthlySalary, rules.map((r:any) => ({...r, method:r.method, value:r.value})))
    setFormError(result.errors)
    if (!result.isValid) return
    setSubmitting(true)
    try { await api.createSplitRule(candidate); setShowForm(false); setDraft({ name:'', priority:1, destinationType:'Move to Wallet', method:'Fix Amount (₦)', value:0 }); setFixedNaira(''); await load() }
    catch (e:any) { setFormError({ form:e.message || 'Could not create split rule' }) }
    finally { setSubmitting(false) }
  }

  if (loading) return <div className="state-card"><div className="spinner"></div><p>Loading split rules…</p></div>
  if (error) return <div className="state-card"><div className="state-icon">!</div><h2>Couldn’t load split rules</h2><p>{error}</p><button className="secondary-button" onClick={load}>Try again</button></div>

  const salary = summary?.monthlySalaryKobo ?? summary?.monthlySalary ?? 0
  const allocated = summary?.totalAllocatedKobo ?? summary?.totalAllocated ?? 0
  const remainder = summary?.remainderKobo ?? Math.max(0, salary - allocated)

  return (
    <>
      <div className="page-heading"><div><p className="eyebrow">AUTOMATION</p><h1>Split rules</h1></div><button className="primary-button small" onClick={() => setShowForm(true)}>Add split rule</button></div>
      <section className="allocation-card panel-card"><div className="allocation-copy"><p>Monthly salary</p><strong>{formatKobo(salary)}</strong></div><div className="allocation-bar"><div style={{width:`${salary ? Math.min(100, allocated/salary*100) : 0}%`}}></div></div><div className="allocation-stats"><span><i className="dot allocated"></i>Allocated <strong>{formatKobo(allocated)}</strong></span><span><i className="dot remainder"></i>Remainder <strong>{formatKobo(remainder)}</strong></span></div></section>
      <section className="panel-card rules-card"><div className="card-heading"><div><p className="eyebrow">ACTIVE AUTOMATION</p><h2>All split rules</h2></div></div>{rules.length === 0 ? <div className="empty-inline"><span>⑂</span><p>No split rules yet</p><button className="secondary-button" onClick={() => setShowForm(true)}>Create first rule</button></div> : <div className="rules-list">{rules.map((rule:any,index:number) => <div className="rule-row" key={rule.id || index}><span className="priority">{rule.priority}</span><div className="rule-main"><strong>{rule.name}</strong><span>{rule.destinationType === 'Move to Wallet' ? rule.walletName || 'Wallet' : rule.beneficiaryName || 'Beneficiary'}</span></div><strong className="rule-value">{rule.method === 'Fix Amount (₦)' ? formatKobo(rule.value) : `${rule.value}%`}</strong><span className={`status ${rule.status === 'paused' ? 'paused' : 'active'}`}>{rule.status || 'active'}</span></div>)}</div>}</section>
      {showForm && <div className="modal-backdrop" role="presentation" onMouseDown={e => {if(e.target===e.currentTarget)setShowForm(false)}}><form className="modal-card" onSubmit={submit} role="dialog" aria-modal="true" aria-labelledby="rule-title"><div className="modal-heading"><div><p className="eyebrow">NEW AUTOMATION</p><h2 id="rule-title">Create split rule</h2></div><button type="button" className="icon-button" onClick={() => setShowForm(false)} aria-label="Close">×</button></div>{formError.form && <div className="alert error" role="alert">{formError.form}</div>}<label>Rule name<input value={draft.name} onChange={e => setDraft({...draft,name:e.target.value})} placeholder="Monthly savings" /></label>{formError.name && <small className="field-error">{formError.name}</small>}<div className="form-grid"><label>Priority<input type="number" min="1" max="100" value={draft.priority} onChange={e => setDraft({...draft,priority:Number(e.target.value)})} /></label><label>Allocation type<select value={draft.method} onChange={e => setDraft({...draft,method:e.target.value as RuleDraft['method']})}><option>Fix Amount (₦)</option><option>Percentage (%)</option></select></label></div>{formError.priority && <small className="field-error">{formError.priority}</small>}<div className="form-grid"><label>Destination<select value={draft.destinationType} onChange={e => setDraft({...draft,destinationType:e.target.value as RuleDraft['destinationType'],walletId:undefined,beneficiaryId:undefined})}><option>Move to Wallet</option><option>Send to Beneficiary</option></select></label><label>{draft.destinationType === 'Move to Wallet' ? 'Wallet' : 'Beneficiary'}<select value={draft.destinationType === 'Move to Wallet' ? draft.walletId || '' : draft.beneficiaryId || ''} onChange={e => draft.destinationType === 'Move to Wallet' ? setDraft({...draft,walletId:e.target.value}) : setDraft({...draft,beneficiaryId:e.target.value})}><option value="">Select…</option>{draft.destinationType === 'Move to Wallet' ? wallets.map((w:any) => <option key={w.id} value={w.id}>{w.name}</option>) : beneficiaries.map((b:any) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label></div>{formError.destination && <small className="field-error">{formError.destination}</small>}<label>{draft.method === 'Fix Amount (₦)' ? 'Fixed amount (₦)' : 'Percentage (%)'}<input type="number" step={draft.method === 'Fix Amount (₦)' ? '0.01' : '0.01'} min="0" value={draft.method === 'Fix Amount (₦)' ? fixedNaira : draft.value || ''} onChange={e => draft.method === 'Fix Amount (₦)' ? setFixedNaira(e.target.value) : setDraft({...draft,value:Number(e.target.value)})} /></label>{formError.value && <small className="field-error">{formError.value}</small>}<div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setShowForm(false)}>Cancel</button><button className="primary-button" disabled={submitting}>{submitting ? 'Creating…' : 'Activate split rule'}</button></div></form></div>}
    </>
  )
}
