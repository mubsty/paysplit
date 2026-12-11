import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'

export function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { setToken } = useAuth()
  const navigate = useNavigate()

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (submitting) return
    setError('')
    setSubmitting(true)
    try {
      const data = await api.login({ email, password, rememberMe })
      setToken(data.accessToken)
      navigate('/dashboard')
    } catch (e: any) {
      if (e.code === 'ACCOUNT_SETUP_INCOMPLETE') {
        sessionStorage.setItem('paysplit_signup_email', email)
        navigate('/signup')
        return
      }
      setError(e.message || 'Unable to sign in')
    }
    finally { setSubmitting(false) }
  }

  return (
    <div className="auth-layout">
      <section className="auth-brand" aria-label="PaySplit">
        <div className="brand brand-light"><span className="brand-mark">P</span><span>PaySplit</span></div>
        <div className="auth-art"><div className="art-card art-card-one"></div><div className="art-card art-card-two"></div><div className="art-coin">₦</div></div>
      </section>
      <section className="auth-panel">
        <form className="auth-form" onSubmit={submit}>
          <div className="auth-heading"><p className="eyebrow">WELCOME BACK</p><h1>Sign in</h1><p>Manage your salary and split rules.</p></div>
          {error && <div className="alert error" role="alert">{error}</div>}
          <label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required autoComplete="email" /></label>
          <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" required autoComplete="current-password" /></label>
          <div className="form-row"><label className="check-label"><input type="checkbox" checked={rememberMe} onChange={e => setRememberMe(e.target.checked)} /> Remember me</label><Link to="/forgot-password">Forgot password?</Link></div>
          <button className="primary-button" disabled={submitting}>{submitting ? 'Signing in…' : 'Sign in'}</button>
          <p className="auth-switch">New to PaySplit? <Link to="/signup">Create an account</Link></p>
        </form>
      </section>
    </div>
  )
}
