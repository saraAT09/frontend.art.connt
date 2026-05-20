import React, { useState, useRef, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications()
  const [showNotif, setShowNotif] = useState(false)
  const [showUser,  setShowUser]  = useState(false)
  const notifRef = useRef(null)
  const userRef  = useRef(null)
  const navigate = useNavigate()
  const { pathname } = useLocation()

  /* Fermer les dropdowns au clic extérieur */
  useEffect(() => {
    const fn = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotif(false)
      if (userRef.current  && !userRef.current.contains(e.target))  setShowUser(false)
    }
    document.addEventListener('mousedown', fn)
    return () => document.removeEventListener('mousedown', fn)
  }, [])

  const handleLogout = async () => { await logout(); navigate('/') }

  const initials = name => name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?'
  const timeAgo  = (d) => {
    const diff = Math.floor((Date.now() - new Date(d)) / 1000)
    if (diff < 60)    return 'À l\'instant'
    if (diff < 3600)  return `Il y a ${Math.floor(diff / 60)} min`
    if (diff < 86400) return `Il y a ${Math.floor(diff / 3600)} h`
    return `Il y a ${Math.floor(diff / 86400)} j`
  }

  return (
    <nav className="navbar">
      <div className="container navbar-inner">

        {/* Logo */}
        <Link to="/" className="navbar-logo">🔨 Artisan<span>Connect</span></Link>

        {/* Liens */}
        <div className="navbar-links">
          <Link to="/"         className={`nav-link${pathname === '/'         ? ' active' : ''}`}>Accueil</Link>
          <Link to="/artisans" className={`nav-link${pathname === '/artisans' ? ' active' : ''}`}>Artisans</Link>
        </div>

        {/* Actions */}
        <div className="navbar-actions">
          {user ? (
            <>
              <Link to="/messages" className={`nav-link${pathname.startsWith('/messages') ? ' active' : ''}`}>
                💬
              </Link>

              {/* Notifications */}
              <div ref={notifRef} style={{ position: 'relative' }}>
                <button className="notif-btn" onClick={() => { setShowNotif(v => !v); setShowUser(false) }}>
                  🔔
                  {unreadCount > 0 && (
                    <span className="notif-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
                  )}
                </button>

                {showNotif && (
                  <div className="notif-dropdown">
                    <div className="notif-header">
                      <h4>Notifications {unreadCount > 0 && `(${unreadCount})`}</h4>
                      {unreadCount > 0 && (
                        <button className="btn btn-ghost btn-sm" onClick={markAllRead}>Tout lire</button>
                      )}
                    </div>
                    <div className="notif-list">
                      {notifications.length === 0 ? (
                        <p style={{ padding: '20px', textAlign: 'center', color: 'var(--c-text-3)', fontSize: 13 }}>
                          Aucune notification
                        </p>
                      ) : notifications.map(n => (
                        <div key={n.id}
                          className={`notif-item${!n.read ? ' unread' : ''}`}
                          onClick={() => {
                            if (!n.read) markRead(n.id)
                            if (n.data?.from_id) navigate(`/messages/${n.data.from_id}`)
                            setShowNotif(false)
                          }}>
                          <div className="notif-icon">💬</div>
                          <div className="notif-content">
                            <p><strong>{n.data?.from}</strong> vous a envoyé un message</p>
                            {n.data?.message && (
                              <p style={{ opacity: .7, marginTop: 2 }}>"{n.data.message.slice(0, 55)}…"</p>
                            )}
                            <p className="notif-time">{timeAgo(n.created_at)}</p>
                          </div>
                          {!n.read && <div className="notif-dot" />}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Menu utilisateur */}
              <div ref={userRef} style={{ position: 'relative' }}>
                <button className="user-menu-btn"
                  onClick={() => { setShowUser(v => !v); setShowNotif(false) }}>
                  {user.photo
                    ? <img src={user.photo} alt="" className="user-avatar-sm" />
                    : <div className="user-avatar-placeholder-sm">{initials(user.name)}</div>
                  }
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{user.name.split(' ')[0]}</span>
                  <span style={{ fontSize: 12, opacity: .4 }}>▾</span>
                </button>

                {showUser && (
                  <div style={{
                    position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                    width: 200, background: 'var(--c-surface)',
                    border: '1.5px solid var(--c-border)',
                    borderRadius: 'var(--radius-lg)',
                    boxShadow: 'var(--shadow-lg)',
                    overflow: 'hidden', animation: 'dropIn .18s ease', zIndex: 999,
                  }}>
                    {[
                      ['📊 Dashboard',   '/dashboard'],
                      ['💬 Messages',    '/messages'],
                      ['👤 Mon profil',  '/profile'],
                    ].map(([label, href]) => (
                      <Link key={href} to={href} onClick={() => setShowUser(false)} style={{
                        display: 'block', padding: '11px 16px', fontSize: 14,
                        color: 'var(--c-text)', borderBottom: '1px solid var(--c-border)',
                      }}
                      onMouseEnter={e => e.target.style.background = 'var(--c-surface-2)'}
                      onMouseLeave={e => e.target.style.background = 'transparent'}>
                        {label}
                      </Link>
                    ))}
                    <button onClick={handleLogout} style={{
                      width: '100%', padding: '11px 16px', fontSize: 14,
                      color: 'var(--c-error)', background: 'transparent',
                      border: 'none', cursor: 'pointer', textAlign: 'left',
                    }}
                    onMouseEnter={e => e.target.style.background = 'var(--c-error-bg)'}
                    onMouseLeave={e => e.target.style.background = 'transparent'}>
                      🚪 Déconnexion
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login"    className="btn btn-ghost btn-sm">Connexion</Link>
              <Link to="/register" className="btn btn-primary btn-sm">S'inscrire</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
