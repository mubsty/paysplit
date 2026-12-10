import { useEffect, useState } from 'react'
import { api } from '../api/client'
import { formatKobo } from '../lib/money'

export function SplitRuns() {
  const [runs, setRuns] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await api.splitRuns()
      setRuns(Array.isArray(data) ? data : data?.items || data?.data || [])
    } catch (e: any) {
      setError(e.message || 'Could not load split history')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  if (loading) return <div className="state-card"><div className="spinner"></div><p>Loading split history…</p></div>
  if (error) return <div className="state-card"><div className="state-icon">!</div><h2>Couldn’t load split history</h2><p>{error}</p><button className="secondary-button" onClick={load}>Try again</button></div>

  return (
    <>
      <div className="page-heading"><div><p className="eyebrow">AUTOMATION HISTORY</p><h1>Split runs</h1></div></div>
      {runs.length === 0 ? (
        <div className="empty-card"><span className="empty-icon">⑂</span><h2>No split runs yet</h2><p>Automatic and manual split runs will appear here.</p></div>
      ) : (
        <section className="panel-card data-table">
          <div className="data-table-head"><strong>Run</strong><strong>Allocated</strong><strong>Status</strong></div>
          {runs.map((run: any, index: number) => (
            <div className="data-table-row" key={run.id || run.reference || index}>
              <div><strong>{run.type === 'manual' ? 'Manual split' : 'Automatic salary split'}</strong><span>{run.createdAt ? new Date(run.createdAt).toLocaleString() : 'Recent run'}</span></div>
              <strong>{formatKobo(run.allocatedAmountKobo ?? run.totalAllocatedKobo ?? run.amountKobo ?? 0)}</strong>
              <span className={`status ${run.status === 'failed' || run.status === 'skipped' ? 'paused' : 'active'}`}>{run.status || 'Complete'}</span>
            </div>
          ))}
        </section>
      )}
    </>
  )
}
