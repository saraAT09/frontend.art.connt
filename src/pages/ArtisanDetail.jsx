import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { artisanAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function ArtisanDetail() {
  const { id }     = useParams()
  const navigate   = useNavigate()
  const { user }   = useAuth()
  const [artisan,  setArtisan]  = useState(null)
  const [loading,  setLoading]  = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    setLoading(true)
    artisanAPI.get(id)
      .then(r  => setArtisan(r.data))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false))
  }, [id])

  const initials = name => name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?'

  const handleMessage = () => {
    if (!user) navigate('/login')
    else navigate(`/messages/${artisan.id}`)
  }

  if (loading) return <div className="page-loader"><div className="spinner" /></div>

  if (notFound) return (
    <div className="page-loader" style={{ flexDirection: 'column', gap: 20 }}>
      <span style={{ fontSize: 48 }}>🔍</span>
      <h2>Artisan introuvable</h2>
      <Link to="/artisans" className="btn btn-primary">← Retour aux artisans</Link>
    </div>
  )

  const p = artisan?.profile

  const renderStars = (r) => {
    const full = Math.floor(r || 0)
    return (
      <span style={{ letterSpacing: 1 }}>
        {'★'.repeat(full).split('').map((s, i) => (
          <span key={i} style={{ color: 'var(--c-gold)' }}>{s}</span>
        ))}
        {'☆'.repeat(5 - full).split('').map((s, i) => (
          <span key={i} style={{ color: 'var(--c-border)' }}>{s}</span>
        ))}
      </span>
    )
  }

  return (
    <div className="page-top">
      <div className="container" style={{ maxWidth: 900 }}>
        <button className="btn btn-ghost btn-sm" style={{ marginBottom: 28 }}
          onClick={() => navigate(-1)}>← Retour</button>

        <div style={{
          display: 'grid', gridTemplateColumns: '300px 1fr',
          gap: 32, alignItems: 'start',
        }}>
          {/* ── Colonne gauche ── */}
          <div>
            {/* Photo */}
            <div style={{
              background: 'var(--c-surface)', borderRadius: 'var(--radius-xl)',
              border: '1px solid var(--c-border)', overflow: 'hidden', marginBottom: 16,
            }}>
              {artisan.photo
                ? <img src={artisan.photo} alt={artisan.name}
                    style={{ width: '100%', aspectRatio: '1', objectFit: 'cover' }} />
                : <div style={{
                    aspectRatio: '1',
                    background: 'linear-gradient(135deg,var(--c-primary),var(--c-primary-light))',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 72, fontWeight: 800, color: '#fff',
                    fontFamily: 'var(--font-display)',
                  }}>{initials(artisan.name)}</div>
              }
            </div>

            {/* Disponibilité */}
            {p?.available && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14,
                background: 'var(--c-success-bg)', borderRadius: 'var(--radius-md)',
                padding: '10px 14px', fontSize: 13, color: 'var(--c-success)', fontWeight: 600,
              }}>
                <span>●</span> Disponible pour de nouvelles missions
              </div>
            )}

            {/* CTA */}
            <button className="btn btn-primary btn-full btn-lg" onClick={handleMessage}
              style={{ marginBottom: 10 }}>
              💬 Envoyer un message
            </button>

                 <div>
  <a href={`tel:${artisan.phone}`} className="btn">
    📞 Call
  </a>

  <a
    href={`https://wa.me/${artisan.phone}`}
    target="_blank"
    className="btn"
  >
    💬 WhatsApp
  </a>
</div>

            {/* Infos de contact */}
            {artisan.email && (
              <div style={{
                marginTop: 16, padding: '14px 16px',
                background: 'var(--c-surface-2)', borderRadius: 'var(--radius-md)',
                fontSize: 13, color: 'var(--c-text-2)',
              }}>
                ✉️ {artisan.email}
              </div>
            )}
          </div>

          {/* ── Colonne droite ── */}
          <div>
            {p && (
              <span className="badge-trade" style={{ fontSize: 13, padding: '5px 14px', marginBottom: 12, display: 'inline-flex' }}>
                ⚒️ {p.trade}
              </span>
            )}

            <h1 style={{ fontSize: 'clamp(26px,4vw,38px)', fontWeight: 800, marginBottom: 10 }}>
              {artisan.name}
            </h1>

            {/* Note */}
            {p?.rating > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <span style={{ fontSize: 22 }}>{renderStars(p.rating)}</span>
                <span style={{ fontWeight: 700, fontSize: 18 }}>{p.rating}</span>
                <span style={{ color: 'var(--c-text-3)', fontSize: 14 }}>
                  ({p.reviews_count} avis)
                </span>
              </div>
            )}

            {/* Localisation */}
            {(p?.location || artisan.city) && (
              <p style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, color: 'var(--c-text-2)', marginBottom: 22 }}>
                📍 {p?.location || artisan.city}
              </p>
            )}

            {/* Description */}
            {p?.description && (
              <div style={{
                background: 'var(--c-surface-2)', borderRadius: 'var(--radius-lg)',
                padding: '20px 24px', marginBottom: 24,
              }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>À propos</h3>
                <p style={{ fontSize: 14, color: 'var(--c-text-2)', lineHeight: 1.75 }}>
                  {p.description}
                </p>
              </div>
            )}

            {/* Services */}
            {p?.services?.length > 0 && (
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>Services proposés</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                  {p.services.map((s, i) => (
                    <div key={i} style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      background: 'var(--c-surface)', border: '1px solid var(--c-border)',
                      borderRadius: 'var(--radius-md)', padding: '12px 18px',
                    }}>
                      <span style={{ fontSize: 14, fontWeight: 500 }}>✓ {s.name}</span>
                      {s.price_from && (
                        <span style={{ fontSize: 13, color: 'var(--c-primary)', fontWeight: 700 }}>
                          À partir de {s.price_from} MAD
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Bouton message bas de page */}
            <button className="btn btn-primary btn-lg" onClick={handleMessage}
              style={{ marginTop: 28 }}>
              💬 Contacter {artisan.name.split(' ')[0]}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
