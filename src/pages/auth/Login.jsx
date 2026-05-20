// frontend/src/pages/auth/Login.jsx
import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function Login() {
  const { login, loading } = useAuth()
  const navigate = useNavigate()
  const [form, setForm]   = useState({ email: '', password: '' })
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const res = await login(form.email, form.password)
    if (res.ok) navigate('/dashboard')
    else setError(res.error)
  }

  return (
    <div className="auth-page">
      <div className="auth-form-side">
        <div className="auth-box">
          <h1 className="auth-title">Bon retour 👋</h1>
          <p className="auth-sub">Connectez-vous à votre compte ArtisanConnect</p>

          {error && <div className="alert alert-error">⚠️ {error}</div>}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email" required
                className="form-input"
                placeholder="vous@email.com"
                value={form.email}
                onChange={e => setForm(f => ({...f, email: e.target.value}))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Mot de passe</label>
              <input
                type="password" required
                className="form-input"
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm(f => ({...f, password: e.target.value}))}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
              {loading ? 'Connexion…' : 'Se connecter'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 24, fontSize: 14, color: 'var(--c-text-2)' }}>
            Pas encore de compte ? <Link to="/register" style={{ color: 'var(--c-primary)', fontWeight: 600 }}>S'inscrire</Link>
          </p>

          <div style={{ marginTop: 24, padding: 16, background: 'var(--c-surface-2)', borderRadius: 'var(--radius-md)', fontSize: 12, color: 'var(--c-text-3)' }}>
           
           
          </div>
        </div>
      </div>
      <div className="auth-visual">
        <div className="auth-visual-content">
          <h2>ArtisanConnect</h2>
          <p style={{ fontSize: 18, color: 'var(--c-text-2)', maxWidth: 300, margin: '0 auto', lineHeight: 1.7 }}>
            La plateforme qui connecte artisans qualifiés et clients au Maroc.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 32, maxWidth: 320 }}>
            {['⚡ Électricien','🔧 Plombier','🪚 Menuisier','🎨 Peintre'].map(s => (
              <div key={s} style={{ background: 'var(--c-surface)', border: '1px solid var(--c-border)', borderRadius: 12, padding: '12px 16px', fontSize: 13, fontWeight: 600 }}>{s}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
