import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import { formatKobo } from '../lib/money'

export function Dashboard() {
  const [summary, setSummary] = useState<any>(null)
  const [transactions, setTransactions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [setupProgress, setSetupProgress] = useState<any>(null)
  const [running, setRunning] = useState(false)
  const [runError, setRunError] = useState('')

  const load = async () => {
    setLoading(true); setError('')
    try {
      const [dash, activity, setup] = await Promise.all([api.dashboard(), api.transactions(), api.setupProgress()])
      setSummary(dash)
      setTransactions(Array.isArray(activity) ? activity : activity?.items || activity?.data || [])
      setSetupProgress(setup)
    } catch (e: any) { setError(e.message || 'Could not load your dashboard') }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const runNow = async () => {
    if (running) return
    setRunning(true)
    setError('')
    setRunError('')
    try {
      await api.runSplits()
      await load()
    } catch (e: any) {
      setError(e.message || 'Could not run split')
    } finally {
      setRunning(false)
    }
  }

  if (loading) return <div className="state-card"><div className="spinner"></div><p>Loading dashboard…</p></div>
  if (error) return <div className="state-card"><div className="state-icon">!</div><h2>Couldn’t load dashboard</h2><p>{error}</p><button className="secondary-button" onClick={load}>Try again</button></div>

  const salaryBalance = summary?.salaryBalanceKobo ?? summary?.balanceKobo ?? summary?.balance ?? 0
  const walletTotal = summary?.walletsTotalKobo ?? summary?.walletsTotal ?? 0
  const allocated = summary?.monthlyAllocatedKobo ?? summary?.splitAllocationKobo ?? 0
  const nextSplit = summary?.nextSplitRun || summary?.nextScheduledSplit || null

  return (
    <>
      <div className="page-heading"><div><p className="eyebrow">OVERVIEW</p><h1>Good morning</h1></div><button className="primary-button small" onClick={runNow} disabled={running}>{running ? 'Running…' : 'Run split now'}</button></div>
      {error && <div className="alert error">{runError || error}</div>}
      {(summary?.partition || setupProgress?.progress?.percent < 100) && <div className="alert success">Complete your account setup. <Link to="/setup">Continue setup</Link></div>}
      <section className="metric-grid" aria-label="Account summary">
        <article className="metric-card dark"><p>Salary balance</p><strong>{formatKobo(salaryBalance)}</strong><span>Available to split</span></article>
        <article className="metric-card"><p>Monthly allocation</p><strong>{formatKobo(allocated)}</strong><span>Across active rules</span></article>
        <article className="metric-card"><p>Wallets total</p><strong>{formatKobo(walletTotal)}</strong><span>Saved across wallets</span></article>
      </section>
      <section className="dashboard-grid">
        <article className="panel-card"><div className="card-heading"><div><p className="eyebrow">NEXT SPLIT</p><h2>{nextSplit?.label || 'No split scheduled'}</h2></div><Link to="/split-rules">View rules</Link></div><div className="next-split"><div className="progress-ring"><span>60%</span></div><div><p>Next pay cycle</p><strong>{nextSplit?.date ? new Date(nextSplit.date).toLocaleDateString() : 'Waiting for salary income'}</strong></div></div></article>
        <article className="panel-card"><div className="card-heading"><div><p className="eyebrow">QUICK ACTIONS</p><h2>Move money</h2></div></div><div className="quick-actions"><Link className="action-tile" to="/wallets"><span>＋</span><p>Create wallet</p></Link><Link className="action-tile" to="/beneficiaries"><span>◎</span><p>Add recipient</p></Link><Link className="action-tile" to="/split-rules"><span>⑂</span><p>Add split rule</p></Link></div></article>
      </section>
      <section className="panel-card activity-card"><div className="card-heading"><div><p className="eyebrow">RECENT ACTIVITY</p><h2>Transactions & splits</h2></div><Link to="/transactions">View all</Link></div>{transactions.length === 0 ? <div className="empty-inline"><span>↔</span><p>No activity yet</p></div> : <div className="activity-list">{transactions.slice(0,5).map((item:any, index:number) => <div className="activity-row" key={item.id || item.reference || index}><div className="activity-icon">{item.direction === 'out' ? '↗' : '↙'}</div><div className="activity-name"><strong>{item.description || item.narration || item.title || 'Transaction'}</strong><span>{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Recent'}</span></div><strong className={item.signedAmount < 0 ? 'amount negative' : 'amount'}>{formatKobo(item.amountKobo ?? item.amount ?? item.signedAmount ?? 0)}</strong></div>)}</div>}</section>
    </>
  )
}
