import { useEffect, useState, type FormEvent } from 'react'
import { api } from '../api/client'

async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Could not read selected file'))
    reader.readAsDataURL(file)
  })
}

export function Kyc() {
  const [status, setStatus] = useState<any>(null)
  const [countries, setCountries] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [countryCode, setCountryCode] = useState('NG')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [identityMethod, setIdentityMethod] = useState('BVN')
  const [idNumber, setIdNumber] = useState('')
  const [documentType, setDocumentType] = useState('Passport')

  const load = async () => {
    setLoading(true); setError('')
    try {
      const [statusData, countryData] = await Promise.all([api.kycStatus(), api.kycCountries()])
      setStatus(statusData)
      setCountries(Array.isArray(countryData) ? countryData : countryData?.items || countryData?.data || [])
      if (statusData?.countryCode) setCountryCode(statusData.countryCode)
      if (statusData?.phoneNumber) setPhoneNumber(statusData.phoneNumber)
    } catch (e: any) { setError(e.message || 'Could not load KYC status') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const saveProfile = async (event: FormEvent) => {
    event.preventDefault(); if (submitting) return
    setSubmitting(true); setError(''); setSuccess('')
    try { await api.kycProfile({ countryCode, phoneNumber }); setSuccess('Profile details saved'); await load() }
    catch (e: any) { setError(e.message || 'Could not save profile') }
    finally { setSubmitting(false) }
  }

  const submitNigeria = async (event: FormEvent) => {
    event.preventDefault(); if (submitting) return
    setSubmitting(true); setError(''); setSuccess('')
    try { await api.kycNigeria({ method: identityMethod, idNumber }); setSuccess('Identity submitted'); await load() }
    catch (e: any) { setError(e.message || 'Could not submit identity') }
    finally { setSubmitting(false) }
  }

  const submitDocument = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); if (submitting) return
    const form = event.currentTarget
    const frontInput = form.elements.namedItem('front') as HTMLInputElement
    const backInput = form.elements.namedItem('back') as HTMLInputElement
    if (!frontInput.files?.[0]) { setError('Choose a front document image'); return }
    setSubmitting(true); setError(''); setSuccess('')
    try {
      const front = await fileToDataUrl(frontInput.files[0])
      const back = backInput.files?.[0] ? await fileToDataUrl(backInput.files[0]) : undefined
      await api.kycInternational({ documentType, front, back })
      setSuccess('Document submitted'); await load()
    } catch (e: any) { setError(e.message || 'Could not submit document') }
    finally { setSubmitting(false) }
  }

  const submitSelfie = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); if (submitting) return
    const input = event.currentTarget.elements.namedItem('selfie') as HTMLInputElement
    if (!input.files?.[0]) { setError('Choose a selfie image'); return }
    setSubmitting(true); setError(''); setSuccess('')
    try {
      const selfie = await fileToDataUrl(input.files[0])
      await api.kycLiveness({ selfie })
      setSuccess('Liveness submitted'); await load()
    } catch (e: any) { setError(e.message || 'Could not submit liveness') }
    finally { setSubmitting(false) }
  }

  if (loading) return <div className="state-card"><div className="spinner"></div><p>Loading verification…</p></div>
  if (error && !status) return <div className="state-card"><div className="state-icon">!</div><h2>Couldn’t load verification</h2><p>{error}</p><button className="secondary-button" onClick={load}>Try again</button></div>

  return (
    <>
      <div className="page-heading"><div><p className="eyebrow">IDENTITY VERIFICATION</p><h1>Complete KYC</h1></div><span className={`status ${status?.approved ? 'active' : 'paused'}`}>{status?.status || 'Pending'}</span></div>
      {success && <div className="alert success" role="status">{success}</div>}
      {error && <div className="alert error" role="alert">{error}</div>}
      <section className="dashboard-grid">
        <article className="panel-card"><div className="card-heading"><div><p className="eyebrow">STEP 1</p><h2>Profile basics</h2></div></div><form onSubmit={saveProfile}><label>Country<select value={countryCode} onChange={e => setCountryCode(e.target.value)} required><option value="">Select country</option>{countries.map((country:any) => <option key={country.code || country.countryCode} value={country.code || country.countryCode}>{country.name || country.countryName}</option>)}</select></label><label>Phone number<input value={phoneNumber} onChange={e => setPhoneNumber(e.target.value)} required /></label><button className="primary-button" style={{marginTop:'16px'}} disabled={submitting}>Save profile</button></form></article>
        <article className="panel-card"><div className="card-heading"><div><p className="eyebrow">STEP 2</p><h2>Identity</h2></div></div>{countryCode === 'NG' ? <form onSubmit={submitNigeria}><label>Identity method<select value={identityMethod} onChange={e => setIdentityMethod(e.target.value)}><option>BVN</option><option>NIN</option></select></label><label>{identityMethod} number<input inputMode="numeric" maxLength={11} value={idNumber} onChange={e => setIdNumber(e.target.value.replace(/\D/g,''))} required /></label><button className="primary-button" style={{marginTop:'16px'}} disabled={submitting}>Verify identity</button></form> : <form onSubmit={submitDocument}><label>Document type<select value={documentType} onChange={e => setDocumentType(e.target.value)}><option>Passport</option><option>Driver's License</option></select></label><label>Front image<input name="front" type="file" accept="image/png,image/jpeg" required /></label><label>Back image (optional)<input name="back" type="file" accept="image/png,image/jpeg" /></label><button className="primary-button" style={{marginTop:'16px'}} disabled={submitting}>Upload document</button></form>}</article>
      </section>
      <section className="panel-card" style={{marginTop:'16px'}}><div className="card-heading"><div><p className="eyebrow">STEP 3</p><h2>Biometric liveness</h2></div></div><form onSubmit={submitSelfie}><label>Selfie image<input name="selfie" type="file" accept="image/png,image/jpeg" required /></label><div className="modal-actions"><button className="primary-button" disabled={submitting}>{submitting ? 'Submitting…' : 'Take and submit selfie'}</button></div></form></section>
    </>
  )
}
