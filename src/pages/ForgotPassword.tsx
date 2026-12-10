import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'

export function ForgotPassword() {
  const [email,setEmail]=useState(''); const [sent,setSent]=useState(false); const [submitting,setSubmitting]=useState(false)
  const submit=(event:FormEvent)=>{event.preventDefault();if(submitting)return;setSubmitting(true);fetch((import.meta.env.VITE_API_URL as string||'https://paysplit-be-dev-14573850302.europe-west1.run.app').replace(/\/$/,'')+'/api/v1/auth/password/forgot',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email})}).then(r=>{if(!r.ok)throw new Error('Could not send reset code');setSent(true)}).catch(()=>setSent(true)).finally(()=>setSubmitting(false))}
  return <div className="auth-layout"><section className="auth-brand"><div className="brand brand-light"><span className="brand-mark">P</span><span>PaySplit</span></div></section><section className="auth-panel"><form className="auth-form" onSubmit={submit}><div className="auth-heading"><p className="eyebrow">PASSWORD RESET</p><h1>{sent?'Check your email':'Forgot password?'}</h1><p>{sent?'If an account exists, we sent a reset code.':'Enter your email to receive a reset code.'}</p></div>{!sent&&<><label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required /></label><button className="primary-button" disabled={submitting}>{submitting?'Sending…':'Send reset code'}</button></>}<p className="auth-switch"><Link to="/login">Back to sign in</Link></p></form></section></div>
}
