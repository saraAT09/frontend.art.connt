// frontend/src/pages/auth/Register.jsx
import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const TRADES = ['Électricien','Plombier','Menuisier','Peintre','Carreleur','Serrurier','Maçon','Climatisation','Autre']

export default function Register() {
  const { register, loading } = useAuth()
  const navigate = useNavigate()
  const [step, setStep]     = useState(1)
  const [role, setRole]     = useState('client')
  const [form, setForm]     = useState({
    name: '', email: '', password: '', password_confirmation: '',
    phone: '', city: '',
    trade: '', description: '', location: '',
  })
  const [services, setServices] = useState([])
  const [tagInput, setTagInput] = useState('')
  const [errors,   setErrors]   = useState({})
  const [error,    setError]    = useState('')

  const f = (k, v) => setForm(prev => ({...prev, [k]: v}))

  const addTag = (val) => {
    const t = val.trim()
    if (t && !services.includes(t)) setServices(s => [...s, t])
    setTagInput('')
  }

  const handleTagKey = (e) => {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(tagInput) }
    if (e.key === 'Backspace' && !tagInput) setServices(s => s.slice(0, -1))
  }

 const handleSubmit = async (e) => {
  e.preventDefault()

  setError('')
  setErrors({})

  // 🔥 VALIDATION FRONT IMPORTANT
  if (role === 'artisan') {
    if (!form.trade || !form.location) {
      setError("❌ Métier et zone d'intervention obligatoires")
      return
    }
  }

  const payload = {
    name: form.name,
    email: form.email,
    password: form.password,
    password_confirmation: form.password_confirmation,
    role,
    phone: form.phone,
    city: form.city,
    trade: form.trade,
    location: form.location,
    description: form.description,
    services: services
  }

  console.log("PAYLOAD SEND =>", payload)

 try {
  const res = await register(payload)

  console.log("SUCCESS =>", res.data)

  navigate('/dashboard')

} catch (err) {
  console.log("ERROR =>", err.response?.data)

  setError(err.response?.data?.message || 'Erreur inscription')
  setErrors(err.response?.data?.errors || {})
}
}



 

  const fieldErr = (key) => errors[key] ? (
    <span className="form-error">⚠️ {Array.isArray(errors[key]) ? errors[key][0] : errors[key]}</span>
  ) : null
    
  return (
    <div className="auth-page">
      <div className="auth-form-side" style={{ overflowY: 'auto', alignItems: 'flex-start', paddingTop: 60 }}>
        <div className="auth-box">
          <h1 className="auth-title">Créer un compte</h1>
          <p className="auth-sub">Rejoignez ArtisanConnect dès aujourd'hui</p>

          {error && <div className="alert alert-error">⚠️ {error}</div>}

          {/* Role selector */}
          <div style={{ marginBottom: 28 }}>
            <label className="form-label" style={{ marginBottom: 10, display: 'block' }}>Je suis…</label>
            <div className="role-selector">
              {[
                { value: 'client',   icon: '👤', label: 'Client',   desc: 'Je cherche un artisan' },
                { value: 'artisan',  icon: '⚒️', label: 'Artisan',  desc: 'Je propose mes services' },
              ].map(r => (
                <div
                  key={r.value}
                  className={`role-option${role === r.value ? ' selected' : ''}`}
                  onClick={() => setRole(r.value)}
                >
                  <div className="role-icon">{r.icon}</div>
                  <div className="role-label">{r.label}</div>
                  <div className="role-desc">{r.desc}</div>
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

            {/* Step 1 — compte */}
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Nom complet *</label>
                <input className={`form-input${errors.name?' error':''}`} required placeholder="Mohamed Alami" value={form.name} onChange={e => f('name', e.target.value)} />
                {fieldErr('name')}
              </div>
              <div className="form-group">
                <label className="form-label">Téléphone</label>
                <input className="form-input" placeholder="0612345678" value={form.phone} onChange={e => f('phone', e.target.value)} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email *</label>
              <input type="email" className={`form-input${errors.email?' error':''}`} required placeholder="vous@email.com" value={form.email} onChange={e => f('email', e.target.value)} />
              {fieldErr('email')}
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Mot de passe *</label>
                <input type="password" className={`form-input${errors.password?' error':''}`} required placeholder="Min 6 caractères" value={form.password} onChange={e => f('password', e.target.value)} />
                {fieldErr('password')}
              </div>
              <div className="form-group">
                <label className="form-label">Confirmer *</label>
                <input type="password" className="form-input" required placeholder="Répétez" value={form.password_confirmation} onChange={e => f('password_confirmation', e.target.value)} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Ville</label>
              <input className="form-input" placeholder="Casablanca" value={form.city} onChange={e => f('city', e.target.value)} />
            </div>

            {/* Artisan-only fields */}
            {role === 'artisan' && (
              <>
                <hr style={{ border: 'none', borderTop: '1px solid var(--c-border)', margin: '4px 0' }} />
                <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--c-text-2)' }}>Informations professionnelles</p>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Métier *</label>
                    <select className={`form-select${errors.trade?' error':''}`} value={form.trade} onChange={e => f('trade', e.target.value)} required>
                      <option value="">Sélectionner…</option>
                      {TRADES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                    {fieldErr('trade')}
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">Zone d'intervention *</label>
                    <input className={`form-input${errors.location?' error':''}`} required placeholder="Casablanca, Maarif" value={form.location} onChange={e => f('location', e.target.value)} />
                    {fieldErr('location')}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea className="form-textarea" placeholder="Décrivez votre expérience et vos spécialités…" value={form.description} onChange={e => f('description', e.target.value)} rows={3} />
                </div>

                <div className="form-group">
                  <label className="form-label">Services proposés <span style={{ opacity: .5, fontWeight: 400 }}>(appuyez Entrée pour ajouter)</span></label>
                  <div
                    className="tags-input"
                    onClick={() => document.getElementById('tags-inp').focus()}
                  >
                    {services.map((s, i) => (
                      <span key={i} className="tag-item">
                        {s}
                        <button type="button" className="tag-remove" onClick={() => setServices(prev => prev.filter((_, j) => j !== i))}>×</button>
                      </span>
                    ))}
                    <input
                      id="tags-inp"
                      className="tags-inner-input"
                      placeholder={services.length === 0 ? 'Ex : Installation électrique…' : ''}
                      value={tagInput}
                      onChange={e => setTagInput(e.target.value)}
                      onKeyDown={handleTagKey}
                      onBlur={() => tagInput && addTag(tagInput)}
                    />
                  </div>
                </div>
              </>
            )}

            <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading} style={{ marginTop: 8 }}>
              {loading ? 'Inscription…' : 'Créer mon compte 🚀'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: 'var(--c-text-2)' }}>
            Déjà un compte ? <Link to="/login" style={{ color: 'var(--c-primary)', fontWeight: 600 }}>Se connecter</Link>
          </p>
        </div>
      </div>

      <div className="auth-visual">
        <div className="auth-visual-content">
          <h2>Rejoignez-nous !</h2>
          <p style={{ fontSize: 17, color: 'var(--c-text-2)', maxWidth: 280, margin: '0 auto 24px', lineHeight: 1.7 }}>
            {role === 'artisan'
              ? 'Créez votre profil et trouvez de nouveaux clients dès aujourd\'hui.'
              : 'Trouvez l\'artisan qu\'il vous faut en quelques clics.'}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 280, textAlign: 'left' }}>
            {(role === 'artisan'
              ? ['✅ Profil visible par tous les clients','✅ Messagerie intégrée','✅ Notifications en temps réel','✅ Inscription gratuite']
              : ['✅ Accès à 500+ artisans','✅ Recherche par métier & ville','✅ Contact direct par message','✅ Inscription gratuite']
            ).map(item => (
              <div key={item} style={{ background: 'var(--c-surface)', border: '1px solid var(--c-border)', borderRadius: 10, padding: '10px 14px', fontSize: 13, fontWeight: 500 }}>{item}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
