import { useEffect, useState } from 'react'
import { api } from '../api/client'
import { formatKobo } from '../lib/money'

function DataPage({title, eyebrow, loader, type}:{title:string;eyebrow:string;loader:()=>Promise<any>;type:'wallet'|'beneficiary'|'transaction'|'notification'}) {
  const [items,setItems]=useState<any[]>([])
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  const load=async()=>{setLoading(true);setError('');try{const d=await loader();setItems(Array.isArray(d)?d:d?.items||d?.data||[])}catch(e:any){setError(e.message||`Could not load ${title.toLowerCase()}`)}finally{setLoading(false)}}
  useEffect(()=>{load()},[])
  if(loading)return <div className="state-card"><div className="spinner"></div><p>Loading {title.toLowerCase()}…</p></div>
  if(error)return <div className="state-card"><div className="state-icon">!</div><h2>Couldn’t load {title.toLowerCase()}</h2><p>{error}</p><button className="secondary-button" onClick={load}>Try again</button></div>
  return <><div className="page-heading"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1></div>{type==='wallet'&&<button className="primary-button small">Create wallet</button>}{type==='beneficiary'&&<button className="primary-button small">Add beneficiary</button>}{type==='transaction'&&<button className="secondary-button small">Export statement</button>}</div>{items.length===0?<div className="empty-card"><span className="empty-icon">{type==='wallet'?'◫':type==='beneficiary'?'◎':type==='transaction'?'↔':'♢'}</span><h2>No {title.toLowerCase()} yet</h2><p>Your {title.toLowerCase()} will appear here.</p></div>:<section className="panel-card data-table"><div className="data-table-head"><strong>{type==='notification'?'Notification':type==='transaction'?'Description':'Name'}</strong><strong>{type==='transaction'?'Amount':'Details'}</strong><strong>Status</strong></div>{items.map((item:any,index:number)=><div className="data-table-row" key={item.id||item.reference||index}><div><strong>{item.name||item.description||item.narration||item.title||item.message||'Item'}</strong><span>{item.createdAt?new Date(item.createdAt).toLocaleDateString():item.categoryName||'PaySplit'}</span></div><strong>{item.balanceKobo!==undefined?formatKobo(item.balanceKobo):item.amountKobo!==undefined||item.amount!==undefined?formatKobo(item.amountKobo??item.amount):item.bankName||item.accountNumber||'—'}</strong><span className={`status ${item.status==='paused'?'paused':'active'}`}>{item.status||item.unread?'Unread':'Complete'}</span></div>)}</section>}</>
}

export function Wallets(){return <DataPage title="Wallets" eyebrow="SAVINGS" loader={api.wallets} type="wallet"/>}
export function Beneficiaries(){return <DataPage title="Beneficiaries" eyebrow="RECIPIENTS" loader={api.beneficiaries} type="beneficiary"/>}
export function Transactions(){return <DataPage title="Transactions" eyebrow="FINANCIAL ACTIVITY" loader={api.transactions} type="transaction"/>}
export function Notifications(){return <DataPage title="Notifications" eyebrow="UPDATES" loader={api.notifications} type="notification"/>}

export function Settings(){
 const [profile,setProfile]=useState<any>(null);const [loading,setLoading]=useState(true);const [error,setError]=useState('')
 useEffect(()=>{api.profile().then(setProfile).catch((e:any)=>setError(e.message)).finally(()=>setLoading(false))},[])
 if(loading)return <div className="state-card"><div className="spinner"></div><p>Loading settings…</p></div>
 if(error)return <div className="state-card"><div className="state-icon">!</div><h2>Couldn’t load settings</h2><p>{error}</p></div>
 return <><div className="page-heading"><div><p className="eyebrow">ACCOUNT</p><h1>Settings</h1></div></div><section className="panel-card settings-card"><h2>Profile</h2><div className="settings-grid"><div><span>Full name</span><strong>{profile?.firstName||'—'} {profile?.lastName||''}</strong></div><div><span>Email</span><strong>{profile?.email||'—'}</strong></div><div><span>Phone</span><strong>{profile?.phoneNumber||'—'}</strong></div><div><span>Member since</span><strong>{profile?.memberSince?new Date(profile.memberSince).toLocaleDateString(): '—'}</strong></div></div></section></>
}
