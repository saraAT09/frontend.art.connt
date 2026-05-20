import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import { messageAPI } from '../../services/api'

/* ════════════════════════════════════════════
 *  Sidebar partagée (Dashboard + MessagesPage + ProfilePage)
 * ════════════════════════════════════════════ */
export function Sidebar({ user, unread }) {
  const navigate  = useNavigate()
  const { logout } = useAuth()
  const path      = window.location.pathname
  const initials  = n => n?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?'

  const links = [
    { icon: '📊', label: 'Dashboard',   href: '/dashboard' },
    { icon: '💬', label: 'Messages',    href: '/messages', badge: unread },
    { icon: '👤', label: 'Mon profil',  href: '/profile' },
    { icon: '🔍', label: 'Artisans',    href: '/artisans' },
  ]

  return (
    <aside className="sidebar">
      <div className="sidebar-user">
        {user?.photo
          ? <img src={user.photo} alt="" className="sidebar-avatar" />
          : <div className="sidebar-avatar-placeholder">{initials(user?.name)}</div>
        }
        <div className="sidebar-name">{user?.name}</div>
        <span className="sidebar-role">
          {user?.role === 'artisan' ? '⚒️ Artisan' : '👤 Client'}
        </span>
      </div>

      <nav className="sidebar-menu">
        {links.map(l => (
          <button key={l.href}
            className={`sidebar-link${path === l.href ? ' active' : ''}`}
            onClick={() => navigate(l.href)}>
            <span className="icon">{l.icon}</span>
            {l.label}
            {l.badge > 0 && <span className="badge-count">{l.badge}</span>}
          </button>
        ))}

        <hr style={{ border: 'none', borderTop: '1px solid var(--c-border)', margin: '12px 4px' }} />

        <button className="sidebar-link" onClick={async () => { await logout(); navigate('/') }}>
          <span className="icon">🚪</span> Déconnexion
        </button>
      </nav>
    </aside>
  )
}

/* ════════════════════════════════════════════
 *  Dashboard principal
 * ════════════════════════════════════════════ */
export default function Dashboard() {
  const { user, isArtisan } = useAuth()
  const { unreadCount }     = useNotifications()
  const navigate            = useNavigate()
  const [convs,   setConvs]   = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    messageAPI.conversations()
      .then(r => setConvs(r.data || []))
      .catch(() => setConvs([]))
      .finally(() => setLoading(false))
  }, [])

  const initials = n => n?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?'
  const todayStr = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long'
  })

  const stats = [
    { icon: '💬', color: 'primary', val: convs.length,                  label: 'Conversations' },
    { icon: '🔔', color: 'accent',  val: unreadCount,                   label: 'Non lus' },
   
   {
  icon: isArtisan ? '✅' : '📍',
  color: 'warning',
  val: isArtisan
    ? (Number(user?.profile?.available) === 1 ? 'non' : 'oui')
    : (user?.city || '—'),
  label: isArtisan ? 'Disponible' : 'Ville',
}
  ]

  return (
    <div className="dashboard-layout">
      <Sidebar user={user} unread={unreadCount} />
      <main className="dashboard-main">

        {/* En-tête */}
        <div className="dash-header">
          <h1 className="dash-title">Bonjour, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="dash-sub">{todayStr}</p>
        </div>

        {/* Statistiques */}
        <div className="stats-grid">
          {stats.map((s, i) => (
            <div key={i} className="stat-card">
              <div className={`stat-card-icon ${s.color}`}>{s.icon}</div>
              <div>
                <div className="stat-card-val">{s.val}</div>
                <div className="stat-card-label">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Profil artisan rapide */}
        {isArtisan && user?.profile && (
          <div style={{
            background: 'var(--c-primary-bg)', border: '1px solid rgba(196,98,45,.2)',
            borderRadius: 'var(--radius-xl)', padding: '18px 24px',
            display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24,
          }}>
            <span style={{ fontSize: 28 }}>⚒️</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 15 }}>
                {user.profile.trade} — {user.profile.location}
              </div>
              <div style={{ fontSize: 13, color: 'var(--c-text-2)', marginTop: 2 }}>
                Note : ⭐ {user.profile.rating} ({user.profile.reviews_count} avis)
              </div>
            </div>
            <button className="btn btn-outline btn-sm" onClick={() => navigate('/profile')}>
              Modifier
            </button>
          </div>
        )}

        {/* Derniers messages */}
        <div style={{
          background: 'var(--c-surface)', borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--c-border)', overflow: 'hidden',
        }}>
          <div style={{
            padding: '18px 24px 14px', display: 'flex',
            justifyContent: 'space-between', alignItems: 'center',
            borderBottom: '1px solid var(--c-border)',
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 700 }}>Derniers messages</h3>
            <Link to="/messages" className="btn btn-ghost btn-sm">Voir tout →</Link>
          </div>

          {loading ? (
            <div className="page-loader" style={{ minHeight: 160 }}>
              <div className="spinner" />
            </div>
          ) : convs.length === 0 ? (
            <div className="empty-state" style={{ padding: '36px 24px' }}>
              <div className="empty-icon">💬</div>
              <h3>Aucune conversation</h3>
              <p>
                {isArtisan
                  ? 'Vos clients vous contacteront ici dès qu\'ils voient votre profil.'
                  : 'Trouvez un artisan et envoyez-lui un message !'}
              </p>
              {!isArtisan && (
                <Link to="/artisans" className="btn btn-primary" style={{ marginTop: 14 }}>
                  Trouver un artisan
                </Link>
              )}
            </div>
          ) : (
            convs.slice(0, 5).map((c, i) => (
              <div key={i} className="conv-item"
                onClick={() => navigate(`/messages/${c.other_user.id}`)}>
                {c.other_user.photo
                  ? <img src={c.other_user.photo} alt="" className="conv-avatar" />
                  : <div className="conv-avatar-placeholder">{initials(c.other_user.name)}</div>
                }
                <div className="conv-info">
                  <div className="conv-name">{c.other_user.name}</div>
                  <div className="conv-last">
                    {c.last_message?.is_mine ? 'Vous : ' : ''}
                    {c.last_message?.body || '—'}
                  </div>
                </div>
                <div className="conv-meta">
                  {c.unread_count > 0 && (
                    <span className="conv-unread">{c.unread_count}</span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  )
}
