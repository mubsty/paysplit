import { useEffect, useState, type FormEvent } from 'react'
import { api } from '../api/client'
import { formatKobo } from '../lib/money'

function DataPage({title, eyebrow, loader, type}:{title:string;eyebrow:string;loader:()=>Promise<any>;type:'wallet'|'beneficiary'|'transaction'|'notification'}) {
  const [items,setItems]=useState<any[]>([])
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  const [search,setSearch]=useState('')
  const [actionBusy,setActionBusy]=useState(false)

  const load=async()=>{setLoading(true);setError('');try{const d=await loader();setItems(Array.isArray(d)?d:d?.items||d?.data||[])}catch(e:any){setError(e.message||`Could not load ${title.toLowerCase()}`)}finally{setLoading(false)}}
  useEffect(()=>{load()},[])

  const exportStatement=async()=>{if(actionBusy)return;setActionBusy(true);setError('');try{const blob=await api.downloadTransactions();const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='paysplit-statement.csv';link.click();URL.revokeObjectURL(url)}catch(e:any){setError(e.message||'Could not export statement')}finally{setActionBusy(false)}}
  const markAllRead=async()=>{if(actionBusy)return;setActionBusy(true);setError('');try{await api.readAllNotifications();await load()}catch(e:any){setError(e.message||'Could not update notifications')}finally{setActionBusy(false)}}
  const markRead=async(id:string)=>{if(actionBusy||!id)return;setActionBusy(true);try{await api.readNotification(id);await load()}catch(e:any){setError(e.message||'Could not update notification')}finally{setActionBusy(false)}}

  if(loading)return <div className="state-card"><div className="spinner"></div><p>Loading {title.toLowerCase()}…</p></div>
  if(error&&!items.length)return <div className="state-card"><div className="state-icon">!</div><h2>Couldn’t load {title.toLowerCase()}</h2><p>{error}</p><button className="secondary-button" onClick={load}>Try again</button></div>

  const needle=search.trim().toLowerCase()
  const filtered=needle ? items.filter((item:any)=>JSON.stringify(item).toLowerCase().includes(needle)) : items

  return <><div className="page-heading"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1></div><div style={{display:'flex',gap:'8px'}}>{type==='transaction'&&<button className="secondary-button small" onClick={exportStatement} disabled={actionBusy}>{actionBusy?'Exporting…':'Export statement'}</button>}{type==='notification'&&<button className="secondary-button small" onClick={markAllRead} disabled={actionBusy}>{actionBusy?'Updating…':'Mark all read'}</button>}</div></div>{error&&<div className="alert error" role="alert">{error}</div>}<div className="panel-card" style={{padding:'12px',marginBottom:'16px'}}><label style={{display:'grid',gap:'6px',fontSize:'12px',fontWeight:700}}>Search {title.toLowerCase()}<input value={search} onChange={e=>setSearch(e.target.value)} placeholder={`Search ${title.toLowerCase()}…`} /></label></div>{filtered.length===0?<div className="empty-card"><span className="empty-icon">{type==='transaction'?'↔':type==='notification'?'♢':'◎'}</span><h2>{needle?'No matches found':`No ${title.toLowerCase()} yet`}</h2><p>{needle?'Try a different search term.':`Your ${title.toLowerCase()} will appear here.`}</p></div>:<section className="panel-card data-table"><div className="data-table-head"><strong>{type==='notification'?'Notification':type==='transaction'?'Description':'Name'}</strong><strong>{type==='transaction'?'Amount':'Details'}</strong><strong>Status</strong></div>{filtered.map((item:any,index:number)=>{const unread=Boolean(item.unread);return <div className="data-table-row" key={item.id||item.reference||index}><div><strong>{item.name||item.description||item.narration||item.title||item.message||'Item'}</strong><span>{item.createdAt?new Date(item.createdAt).toLocaleDateString():item.categoryName||'PaySplit'}</span></div><strong>{item.balanceKobo!==undefined?formatKobo(item.balanceKobo):item.amountKobo!==undefined||item.amount!==undefined?formatKobo(item.amountKobo??item.amount):item.bankName||item.accountNumber||'—'}</strong>{type==='notification'?<button className={`status ${unread?'active':'paused'}`} onClick={()=>markRead(item.id)} disabled={!unread||actionBusy}>{unread?'Mark read':'Read'}</button>:<span className={`status ${item.status==='paused'?'paused':'active'}`}>{item.status||'Complete'}</span>}</div>})}</section>}</>
}

export function Wallets(){return <DataPage title="Wallets" eyebrow="SAVINGS" loader={api.wallets} type="wallet"/>}
export function Beneficiaries(){return <DataPage title="Beneficiaries" eyebrow="RECIPIENTS" loader={api.beneficiaries} type="beneficiary"/>}
export function Transactions(){return <DataPage title="Transactions" eyebrow="FINANCIAL ACTIVITY" loader={api.transactions} type="transaction"/>}
export function Notifications(){return <DataPage title="Notifications" eyebrow="UPDATES" loader={api.notifications} type="notification"/>}

export function Settings(){
 const [profile,setProfile]=useState<any>(null)
 const [preferences,setPreferences]=useState({push:true,sms:false,email:true})
 const [firstName,setFirstName]=useState('')
 const [lastName,setLastName]=useState('')
 const [phoneNumber,setPhoneNumber]=useState('')
 const [currentPassword,setCurrentPassword]=useState('')
 const [newPassword,setNewPassword]=useState('')
 const [confirmPassword,setConfirmPassword]=useState('')
 const [loading,setLoading]=useState(true)
 const [error,setError]=useState('')
 const [success,setSuccess]=useState('')
 const [saving,setSaving]=useState(false)
 useEffect(()=>{Promise.all([api.profile(),api.notificationPreferences()]).then(([profileData,preferenceData])=>{setProfile(profileData);setFirstName(profileData?.firstName||'');setLastName(profileData?.lastName||'');setPhoneNumber(profileData?.phoneNumber||'');setPreferences(preferenceData?.push !== undefined ? preferenceData : {push:true,sms:false,email:true})}).catch((e:any)=>setError(e.message)).finally(()=>setLoading(false))},[])
 const savePreferences=async()=>{if(saving)return;setSaving(true);setError('');setSuccess('');try{await api.updateNotificationPreferences(preferences);setSuccess('Notification preferences saved')}catch(e:any){setError(e.message||'Could not save preferences')}finally{setSaving(false)}}
 const savePersonalDetails=async(event:FormEvent)=>{event.preventDefault();if(saving)return;setSaving(true);setError('');setSuccess('');try{await api.updatePersonalDetails({firstName,lastName,phoneNumber});setSuccess('Personal details saved')}catch(e:any){setError(e.message||'Could not save personal details')}finally{setSaving(false)}}
 const changePassword=async(event:FormEvent)=>{event.preventDefault();if(saving)return;if(newPassword!==confirmPassword){setError('Passwords do not match');return}setSaving(true);setError('');setSuccess('');try{await api.changePassword({currentPassword,newPassword,confirmPassword});setCurrentPassword('');setNewPassword('');setConfirmPassword('');setSuccess('Password changed')}catch(e:any){setError(e.message||'Could not change password')}finally{setSaving(false)}}
 if(loading)return <div className="state-card"><div className="spinner"></div><p>Loading settings…</p></div>
 if(error&&!profile)return <div className="state-card"><div className="state-icon">!</div><h2>Couldn’t load settings</h2><p>{error}</p></div>
 return <><div className="page-heading"><div><p className="eyebrow">ACCOUNT</p><h1>Settings</h1></div></div>{success&&<div className="alert success" role="status">{success}</div>}{error&&<div className="alert error" role="alert">{error}</div>}<section className="panel-card settings-card"><h2>Personal details</h2><form onSubmit={savePersonalDetails}><div className="form-grid"><label>First name<input value={firstName} onChange={e=>setFirstName(e.target.value)} /></label><label>Last name<input value={lastName} onChange={e=>setLastName(e.target.value)} /></label></div><label>Phone number<input value={phoneNumber} onChange={e=>setPhoneNumber(e.target.value)} /></label><div className="modal-actions"><button className="primary-button" disabled={saving}>{saving?'Saving…':'Save personal details'}</button></div></form></section><section className="panel-card settings-card" style={{marginTop:'16px'}}><h2>Security</h2><form onSubmit={changePassword}><label>Current password<input type="password" value={currentPassword} onChange={e=>setCurrentPassword(e.target.value)} required /></label><div className="form-grid"><label>New password<input type="password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} minLength={8} required /></label><label>Confirm password<input type="password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} minLength={8} required /></label></div><div className="modal-actions"><button className="primary-button" disabled={saving}>{saving?'Updating…':'Change password'}</button></div></form></section><section className="panel-card settings-card" style={{marginTop:'16px'}}><h2>Notifications</h2><div className="form-grid">{(['push','sms','email'] as const).map(channel=><label className="check-label" key={channel}><input type="checkbox" checked={preferences[channel]} onChange={e=>setPreferences({...preferences,[channel]:e.target.checked})}/>{channel.toUpperCase()}</label>)}</div><div className="modal-actions"><button className="primary-button" onClick={savePreferences} disabled={saving}>{saving?'Saving…':'Save preferences'}</button></div></section></>
}
