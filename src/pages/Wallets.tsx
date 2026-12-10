import { useEffect, useState, type FormEvent } from 'react'
import { api } from '../api/client'
import { formatKobo, nairaToKobo } from '../lib/money'

export function Wallets() {
  const [items, setItems] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [colors, setColors] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [name, setName] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [accentColor, setAccentColor] = useState('#2D7557')
  const [targetNaira, setTargetNaira] = useState('')

  const load = async () => {
    setLoading(true); setError('')
    try {
      const [walletData, categoryData, colorData] = await Promise.all([
        api.wallets(), api.walletCategories(), api.walletAccentColors(),
      ])
      setItems(Array.isArray(walletData) ? walletData : walletData?.items || walletData?.data || [])
      const categoryItems = Array.isArray(categoryData) ? categoryData : categoryData?.items || categoryData?.data || []
      setCategories(categoryItems)
      setColors(Array.isArray(colorData) ? colorData : colorData?.colors || [])
    } catch (e: any) { setError(e.message || 'Could not load wallets') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (submitting) return
    setSubmitting(true); setFormError('')
    try {
      await api.createWallet({
        name,
        categoryId,
        accentColor,
        targetAmount: targetNaira ? nairaToKobo(targetNaira) : null,
      })
      setShowForm(false); setName(''); setCategoryId(''); setTargetNaira(''); await load()
    } catch (e: any) { setFormError(e.message || 'Could not create wallet') }
    finally { setSubmitting(false) }
  }

  if (loading) return <div className="state-card"><div className="spinner"></div><p>Loading wallets…</p></div>
  if (error) return <div className="state-card"><div className="state-icon">!</div><h2>Couldn’t load wallets</h2><p>{error}</p><button className="secondary-button" onClick={load}>Try again</button></div>

  return (
    <>
      <div className="page-heading"><div><p className="eyebrow">SAVINGS</p><h1>Wallets</h1></div><button className="primary-button small" onClick={() => setShowForm(true)}>Create wallet</button></div>
      {items.length === 0 ? <div className="empty-card"><span className="empty-icon">◫</span><h2>No wallets yet</h2><p>Create a wallet to organize your savings.</p><button className="secondary-button" onClick={() => setShowForm(true)}>Create first wallet</button></div> : <section className="metric-grid">{items.map((wallet: any) => <article className="metric-card" key={wallet.id}><p>{wallet.name}</p><strong>{formatKobo(wallet.balanceKobo ?? wallet.balance ?? 0)}</strong><span>{wallet.targetAmount ? `Target ${formatKobo(wallet.targetAmount)}` : 'No target'}</span></article>)}</section>}
      {showForm && <div className="modal-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setShowForm(false) }}><form className="modal-card" onSubmit={submit} role="dialog" aria-modal="true"><div className="modal-heading"><div><p className="eyebrow">NEW SAVINGS WALLET</p><h2>Create wallet</h2></div><button type="button" className="icon-button" onClick={() => setShowForm(false)} aria-label="Close">×</button></div>{formError && <div className="alert error" role="alert">{formError}</div>}<label>Wallet name<input value={name} onChange={e => setName(e.target.value)} required /></label><label>Category<select value={categoryId} onChange={e => setCategoryId(e.target.value)} required><option value="">Select category</option>{categories.map((category: any) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label><label>Target amount (₦, optional)<input type="number" min="0.01" step="0.01" value={targetNaira} onChange={e => setTargetNaira(e.target.value)} /></label><label>Accent colour<select value={accentColor} onChange={e => setAccentColor(e.target.value)}>{(colors.length ? colors : ['#2D7557', '#7AA874', '#D4A63B', '#6C78A9']).map(color => <option key={color} value={color}>{color}</option>)}</select></label><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setShowForm(false)}>Cancel</button><button className="primary-button" disabled={submitting}>{submitting ? 'Creating…' : 'Create wallet'}</button></div></form></div>}
    </>
  )
}
