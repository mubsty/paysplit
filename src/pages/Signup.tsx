import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/client'

export function Signup() {
  const [form, setForm] = useState({ firstName: '', lastName: '', email: sessionStorage.getItem('paysplit_signup_email') || '' })
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [step, setStep] = useState<'details' | 'verify' | 'password'>(
    sessionStorage.getItem('paysplit_signup_email') ? 'verify' : 'details'
  )
  const [setupToken, setSetupToken] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  const submitDetails = async (event: FormEvent) => {
    event.preventDefault(); if (submitting) return
    setSubmitting(true); setError('')
    try { await api.signup(form); setStep('verify') } catch (e: any) { setError(e.message) }
    finally { setSubmitting(false) }
  }
  const submitCode = async (event: FormEvent) => {
    event.preventDefault(); if (submitting) return
    setSubmitting(true); setError('')
    try { const data = await api.verifyEmail({ email: form.email, code }); setSetupToken(data.setupToken); setStep('password') } catch (e: any) { setError(e.message) }
    finally { setSubmitting(false) }
  }
  const submitPassword = async (event: FormEvent) => {
    event.preventDefault(); if (submitting) return
    if (password !== confirmPassword) { setError('Passwords do not match'); return }
    setSubmitting(true); setError('')
    try {
      const data = await api.setPassword({ password, confirmPassword }, setupToken)
      localStorage.setItem('paysplit_access_token', data.accessToken)
      navigate('/dashboard')
    } catch (e: any) { setError(e.message) }
    finally { setSubmitting(false) }
  }

  return (
    <div className="auth-layout">
      <section className="auth-brand"><div className="brand brand-light"><span className="brand-mark">P</span><span>PaySplit</span></div><div className="auth-art"><div className="art-card art-card-one"></div><div className="art-card art-card-two"></div><div className="art-coin">₦</div></div></section>
      <section className="auth-panel">
        {step === 'details' && <form className="auth-form" onSubmit={submitDetails}><div className="auth-heading"><p className="eyebrow">GET STARTED</p><h1>Create account</h1><p>It takes less than a minute.</p></div>{error && <div className="alert error" role="alert">{error}</div>}<div className="form-grid"><label>First name<input value={form.firstName} onChange={e => setForm({...form, firstName:e.target.value})} required /></label><label>Last name<input value={form.lastName} onChange={e => setForm({...form, lastName:e.target.value})} required /></label></div><label>Email address<input type="email" value={form.email} onChange={e => setForm({...form, email:e.target.value})} required /></label><button className="primary-button" disabled={submitting}>{submitting ? 'Creating…' : 'Continue'}</button><p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p></form>}
        {step === 'verify' && <form className="auth-form" onSubmit={submitCode}><div className="auth-heading"><p className="eyebrow">VERIFY EMAIL</p><h1>Enter the 6-digit code</h1><p>We sent a code to {form.email}</p></div>{error && <div className="alert error" role="alert">{error}</div>}<label>Verification code<input inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={code} onChange={e => setCode(e.target.value.replace(/\D/g,''))} required /></label><button className="primary-button" disabled={submitting}>Verify email</button></form>}
        {step === 'password' && <form className="auth-form" onSubmit={submitPassword}><div className="auth-heading"><p className="eyebrow">SECURE ACCOUNT</p><h1>Create password</h1><p>Use uppercase, lowercase, a number and a symbol.</p></div>{error && <div className="alert error" role="alert">{error}</div>}<label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} minLength={8} required /></label><label>Confirm password<input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} minLength={8} required /></label><button className="primary-button" disabled={submitting}>{submitting ? 'Creating account…' : 'Finish signup'}</button></form>}
      </section>
    </div>
  )
}
