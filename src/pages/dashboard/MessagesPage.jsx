import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { messageAPI } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { Sidebar } from './Dashboard'
import { useNotifications } from '../../context/NotificationContext'

export default function MessagesPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { unreadCount } = useNotifications()

  const [convs, setConvs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)

    messageAPI.conversations()
      .then(r => setConvs(r.data))
      .catch(() => setConvs([]))
      .finally(() => setLoading(false))

  }, [unreadCount]) // 🔥 refresh auto quand notif/message change

  const initials = name =>
    name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?'

  const timeAgo = (d) => {
    if (!d) return ''
    const diff = Math.floor((Date.now() - new Date(d)) / 1000)
    if (diff < 60) return 'maintenant'
    if (diff < 3600) return `${Math.floor(diff / 60)} min`
    if (diff < 86400) return `${Math.floor(diff / 3600)} h`
    return `${Math.floor(diff / 86400)} j`
  }
  useEffect(() => {
  const load = async () => {
    try {
      const r = await messageAPI.conversations()
      setConvs(r.data)
    } catch {
      setConvs([])
    }
    setLoading(false)
  }

  load()
}, [])
  return (
    <div className="dashboard-layout">
      <Sidebar user={user} unread={unreadCount} />

      <main className="dashboard-main">
        <div className="dash-header">
          <h1 className="dash-title">Messages</h1>
          <p className="dash-sub">Toutes vos conversations</p>
        </div>

        <div style={{
          background: 'var(--c-surface)',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--c-border)',
          overflow: 'hidden',
          maxWidth: 680,
        }}>

          {loading ? (
            <div className="page-loader" style={{ minHeight: 200 }}>
              <div className="spinner" />
            </div>
          ) : convs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">💬</div>
              <h3>Aucune conversation</h3>
              <p>
                {user?.role === 'artisan'
                  ? 'Vos clients vous contacteront ici.'
                  : 'Trouvez un artisan et envoyez-lui un message !'}
              </p>
            </div>
          ) : (
            convs.map((c, i) => (
              <div
                key={i}
                className="conv-item"
                onClick={() => navigate(`/messages/${c.other_user.id}`)}
              >
                {c.other_user.photo
                  ? <img src={c.other_user.photo} className="conv-avatar" />
                  : <div className="conv-avatar-placeholder">
                      {initials(c.other_user.name)}
                    </div>
                }

                <div className="conv-info">
                  <div className="conv-name">{c.other_user.name}</div>
                  <div className="conv-last">
                    {c.last_message?.is_mine ? 'Vous : ' : ''}
                    {c.last_message?.body || '—'}
                  </div>
                </div>

                <div className="conv-meta">
                  <span className="conv-time">
                    {timeAgo(c.last_message?.created_at)}
                  </span>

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