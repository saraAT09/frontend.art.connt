import React, { useState, useRef, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { profileAPI } from '../../services/api'
import { Sidebar } from './Dashboard'
import { useNotifications } from '../../context/NotificationContext'

const TRADES = [
  'Électricien','Plombier','Menuisier','Peintre','Carreleur',
  'Serrurier','Maçon','Climatisation','Autre'
]

export default function ProfilePage() {
  const { user, updateUser, isArtisan } = useAuth()
  const { unreadCount } = useNotifications()
  const fileRef = useRef(null)

  const [form, setForm] = useState({
    name:        user?.name                 || '',
    phone:       user?.phone                || '',
    city:        user?.city                 || '',
    trade:       user?.profile?.trade       || '',
    description: user?.profile?.description || '',
    location:    user?.profile?.location    || '',
    available:   user?.profile?.available ?? true,
  })

  const [services, setServices] = useState(
    user?.profile?.services?.map(s => s.name) || []
  )
  const [tagInput, setTagInput] = useState('')
  const [saving, setSaving]   = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError]     = useState('')

  // ── Récupérer le user à jour depuis /auth/me
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await profileAPI.me()  // appel correct à /auth/me
        updateUser(res.data.user)
        // mettre à jour le formulaire et services
        setForm({
          name:        res.data.user.name,
          phone:       res.data.user.phone,
          city:        res.data.user.city,
          trade:       res.data.user.profile?.trade || '',
          description: res.data.user.profile?.description || '',
          location:    res.data.user.profile?.location || '',
          available:   res.data.user.profile?.available ?? true,
        })
        setServices(res.data.user.profile?.services?.map(s => s.name) || [])
      } catch (e) {
        console.error('Erreur fetch /me:', e)
      }
    }
    fetchUser()
  }, [updateUser])

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }))

  // ── Tags services
  const addTag = (val) => {
    const t = val.trim()
    if (t && !services.includes(t)) setServices(s => [...s, t])
    setTagInput('')
  }
  const handleTagKey = (e) => {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(tagInput) }
    if (e.key === 'Backspace' && !tagInput) setServices(s => s.slice(0, -1))
  }

  // ── Upload photo
  const handlePhoto = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    const fd = new FormData()
    fd.append('photo', file)
    try {
      const { data } = await profileAPI.uploadPhoto(fd)
      updateUser(prev => ({ ...prev, photo: data.photo_url }))
      setSuccess('Photo mise à jour !')
      setTimeout(() => setSuccess(''), 3000)
    } catch {
      setError('Erreur upload photo.')
      setTimeout(() => setError(''), 3000)
    }
  }

  // ── Sauvegarde profil
  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true); setError(''); setSuccess('')
    try {
      const payload = { ...form, services }
      const { data } = await profileAPI.update(payload)
      updateUser(data.user)
      setSuccess('Profil mis à jour avec succès ✅')
      setTimeout(() => setSuccess(''), 4000)
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur de sauvegarde.')
      setTimeout(() => setError(''), 4000)
    } finally {
      setSaving(false)
    }
  }

  const initials = name => name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?'

  return (
    <div className="dashboard-layout">
      <Sidebar user={user} unread={unreadCount} />
      <main className="dashboard-main">
        <div className="dash-header">
          <h1 className="dash-title">Mon profil</h1>
          <p className="dash-sub">Gérez vos informations personnelles et professionnelles</p>
        </div>

        {success && <div className="alert alert-success">✅ {success}</div>}
        {error && <div className="alert alert-error">⚠️ {error}</div>}

        <div style={{
          background: 'var(--c-surface)', borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--c-border)', padding: 32, maxWidth: 660,
        }}>
          {/* Photo */}
          <div
            className="profile-photo-upload"
            onClick={() => fileRef.current.click()}
            style={{ cursor: 'pointer' }}
          >
            {user?.photo
?<img
  src={`http://127.0.0.1:8000/${user.photo}`}
  alt=""
  className="profile-photo"
/>              : <div className="profile-photo-placeholder">{initials(user?.name)}</div>
            }
            <div className="photo-overlay">📷</div>
          </div>
          <input ref={fileRef} type="file"
            accept="image/jpeg,image/png,image/webp"
            style={{ display: 'none' }}
            onChange={handlePhoto}
          />
          <p style={{ fontSize: 12, color: 'var(--c-text-3)', marginBottom: 28 }}>
            Cliquez pour modifier — JPG, PNG, WebP (max 4 Mo)
          </p>

          {/* Artisan rating */}
          {isArtisan && user?.profile && (
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                {Array.from({ length: 5 }, (_, i) => (
                  <span key={i}>{i < Math.round(user.profile.rating ?? 0) ? '★' : '☆'}</span>
                ))}
                <span style={{ marginLeft: 6, fontSize: 13, color: 'var(--c-text-2)' }}>
                  ({user.profile.reviews_count ?? 0} avis)
                </span>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

            {/* Infos de base */}
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Nom complet</label>
                <input className="form-input" value={form.name}
                  onChange={e => f('name', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Téléphone</label>
                <input className="form-input" value={form.phone}
                  onChange={e => f('phone', e.target.value)} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" value={user?.email} disabled
                style={{ opacity: .6, cursor: 'not-allowed' }} />
            </div>

            <div className="form-group">
              <label className="form-label">Ville</label>
              <input className="form-input" placeholder="Casablanca"
                value={form.city} onChange={e => f('city', e.target.value)} />
            </div>

            {/* Artisan uniquement */}
            {isArtisan && (
              <>
                <hr style={{ border: 'none', borderTop: '1px solid var(--c-border)' }} />
                <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--c-text-2)' }}>
                  ⚒️ Informations artisan
                </p>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Métier</label>
                    <select className="form-select" value={form.trade}
                      onChange={e => f('trade', e.target.value)}>
                      <option value="">Sélectionner…</option>
                      {TRADES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Zone d'intervention</label>
                    <input className="form-input" placeholder="Casablanca, Maarif"
                      value={form.location} onChange={e => f('location', e.target.value)} />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea className="form-textarea" rows={4}
                    placeholder="Décrivez votre expérience et vos spécialités…"
                    value={form.description} onChange={e => f('description', e.target.value)} />
                </div>

                {/* Disponibilité toggle */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <label style={{ position: 'relative', display: 'inline-block', width: 44, height: 24 }}>
                    <input type="checkbox" checked={form.available}
                      onChange={e => f('available', e.target.checked)}
                      style={{ opacity: 0, width: 0, height: 0 }} />
                    <span style={{
                      position: 'absolute', inset: 0, cursor: 'pointer',
                      background: form.available ? 'var(--c-success)' : 'var(--c-border)',
                      borderRadius: 24, transition: 'background .2s',
                    }}>
                      <span style={{
                        position: 'absolute', top: 3, left: form.available ? 23 : 3,
                        width: 18, height: 18, background: '#fff',
                        borderRadius: '50%', transition: 'left .2s',
                        boxShadow: '0 1px 3px rgba(0,0,0,.2)',
                      }} />
                    </span>
                  </label>
                  <span style={{ fontSize: 14, fontWeight: 500,
                    color: form.available ? 'var(--c-success)' : 'var(--c-text-3)' }}>
                    {form.available ? '✅ Disponible pour de nouvelles missions' : '❌ Indisponible actuellement'}
                  </span>
                </div>

                {/* Services */}
                <div className="form-group">
                  <label className="form-label">
                    Services proposés
                    <span style={{ opacity: .5, fontWeight: 400, marginLeft: 6 }}>
                      (Entrée pour ajouter)
                    </span>
                  </label>
                  <div className="tags-input"
                    onClick={() => document.getElementById('srv-inp').focus()}>
                    {services.map((s, i) => (
                      <span key={i} className="tag-item">
                        {s}
                        <button type="button" className="tag-remove"
                          onClick={() => setServices(p => p.filter((_, j) => j !== i))}>×</button>
                      </span>
                    ))}
                    <input id="srv-inp" className="tags-inner-input"
                      placeholder={services.length === 0 ? 'Ex: Installation électrique…' : ''}
                      value={tagInput}
                      onChange={e => setTagInput(e.target.value)}
                      onKeyDown={handleTagKey}
                      onBlur={() => tagInput && addTag(tagInput)} />
                  </div>
                </div>
              </>
            )}

            <button type="submit" className="btn btn-primary"
              disabled={saving} style={{ alignSelf: 'flex-start', minWidth: 170 }}>
              {saving ? '⏳ Sauvegarde…' : '💾 Sauvegarder les modifications'}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}