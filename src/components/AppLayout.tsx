import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useState } from 'react'

const links = [
  ['Dashboard', '/dashboard', '⌂'], ['Wallets', '/wallets', '◫'],
  ['Beneficiaries', '/beneficiaries', '◎'], ['Split Rules', '/split-rules', '⑂'],
  ['Transactions', '/transactions', '↔'], ['Notifications', '/notifications', '♢'],
  ['Split Runs', '/split-runs', '◷'], ['Account Setup', '/setup', '⚙'],
  ['Identity Verification', '/kyc', '✓'],
]

export function AppLayout() {
  const { setToken } = useAuth()
  const navigate = useNavigate()
  const [loggingOut, setLoggingOut] = useState(false)

  const logout = async () => {
    if (loggingOut) return
    setLoggingOut(true)
    try { await api.logout() } catch { /* local logout is still safe */ }
    setToken(null)
    navigate('/login')
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <NavLink to="/dashboard" className="brand" aria-label="PaySplit dashboard">
          <span className="brand-mark">P</span><span>PaySplit</span>
        </NavLink>
        <nav className="side-nav" aria-label="Primary navigation">
          {links.map(([label, to, icon]) => (
            <NavLink key={to} to={to} className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
              <span className="nav-icon" aria-hidden="true">{icon}</span><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <NavLink to="/settings" className="nav-item"> <span className="nav-icon">⚙</span><span>Settings</span></NavLink>
          <button className="nav-item logout" onClick={logout} disabled={loggingOut}>
            <span className="nav-icon">↪</span><span>{loggingOut ? 'Signing out…' : 'Sign out'}</span>
          </button>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" aria-label="Open navigation">☰</button>
          <div className="top-actions">
            <button className="icon-button" aria-label="Search">⌕</button>
            <NavLink to="/notifications" className="icon-button" aria-label="Notifications">♢</NavLink>
            <NavLink to="/settings" className="avatar" aria-label="Open profile">MH</NavLink>
          </div>
        </header>
        <div className="page-content"><Outlet /></div>
      </main>
    </div>
  )
}
