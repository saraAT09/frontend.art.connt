// frontend/src/pages/Home.jsx
import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'

const TRADES = ['Électricien','Plombier','Menuisier','Peintre','Carreleur','Serrurier','Maçon','Climatisation']

export default function Home() {
  const navigate = useNavigate()
  const [search, setSearch] = useState({ name: '', trade: '', location: '' })

  const handleSearch = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (search.name)     params.set('name',     search.name)
    if (search.trade)    params.set('trade',    search.trade)
    if (search.location) params.set('location', search.location)
    navigate(`/artisans?${params.toString()}`)
  }

  return (
    <>
      {/* HERO */}
      <section className="hero">
        <div className="hero-bg-shape" />
        <div className="hero-bg-dots" />
        <div className="container" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '64px', alignItems: 'center', width: '100%' }}>
          <div className="hero-content">
            <div className="hero-eyebrow">
              <span>✨</span> Plateforme N°1 des artisans au Maroc
            </div>
            <h1 className="hero-title">
              Trouvez l'<em>artisan</em> qu'il vous faut — vite et bien
            </h1>
            <p className="hero-sub">
              Des centaines d'artisans qualifiés à votre service. Plombier, électricien, menuisier… 
              Contactez-les directement et recevez un devis en quelques minutes.
            </p>

            {/* Search bar */}
            <form className="search-bar" onSubmit={handleSearch}>
              <div className="search-field">
                <span style={{ fontSize: '18px', flexShrink: 0 }}>🔍</span>
                <input
                  placeholder="Nom de l'artisan…"
                  value={search.name}
                  onChange={e => setSearch(s => ({...s, name: e.target.value}))}
                />
              </div>
              <div className="search-divider" />
              <div className="search-field">
                <span style={{ fontSize: '18px', flexShrink: 0 }}>⚒️</span>
                <input
                  placeholder="Métier (plombier…)"
                  value={search.trade}
                  onChange={e => setSearch(s => ({...s, trade: e.target.value}))}
                />
              </div>
              <div className="search-divider" />
              <div className="search-field">
                <span style={{ fontSize: '18px', flexShrink: 0 }}>📍</span>
                <input
                  placeholder="Ville…"
                  value={search.location}
                  onChange={e => setSearch(s => ({...s, location: e.target.value}))}
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Rechercher
              </button>
            </form>

            {/* Stats */}
            <div className="hero-stats">
              {[
                { num: '500+', label: 'Artisans inscrits' },
                { num: '2 000+', label: 'Clients satisfaits' },
                { num: '15 villes', label: 'Couverture nationale' },
              ].map((s, i) => (
                <div key={i} className="stat-item">
                  <span className="stat-num">{s.num}</span>
                  <span className="stat-label">{s.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Floating card */}
          <div className="hero-visual">
            <div className="hero-card-float">
              <div className="hero-card-badge-wrap">
                <span style={{ background: 'var(--c-success-bg)', color: 'var(--c-success)', fontSize: '11px', fontWeight: 700, padding: '3px 10px', borderRadius: '999px' }}>
                  ● Disponible
                </span>
                <span style={{ background: 'var(--c-primary-bg)', color: 'var(--c-primary)', fontSize: '11px', fontWeight: 700, padding: '3px 10px', borderRadius: '999px' }}>
                  ⚒️ Électricien
                </span>
              </div>
              <div style={{ display: 'flex', gap: '14px', marginBottom: '16px', alignItems: 'center' }}>
                <div style={{ width: 56, height: 56, borderRadius: 14, background: 'linear-gradient(135deg,var(--c-primary),var(--c-primary-light))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 22, fontWeight: 800, fontFamily: 'var(--font-display)', flexShrink: 0 }}>MA</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 16, fontFamily: 'var(--font-display)' }}>SaraAT</div>
                  <div style={{ fontSize: 12, color: 'var(--c-text-3)', display: 'flex', alignItems: 'center', gap: 4 }}>📍 Casablanca</div>
                  <div style={{ color: 'var(--c-gold)', fontSize: 13, marginTop: 2 }}>★★★★★ <span style={{ color: 'var(--c-text-3)' }}>(49 avis)</span></div>
                </div>
              </div>
              <p style={{ fontSize: 13, color: 'var(--c-text-2)', marginBottom: 14, lineHeight: 1.6 }}>
                Électricien diplômé avec 12 ans d'expérience. Intervention rapide sur tout Casablanca.
              </p>
              <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
                {['Installation', 'Dépannage', 'Tableau électrique'].map(s => (
                  <span key={s} className="service-tag">{s}</span>
                ))}
              </div>
              <Link to="/artisans" className="btn btn-primary btn-full">💬 Envoyer un message</Link>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div style={{ marginBottom: 32, textAlign: 'center' }}>
            <p className="section-label">Catégories</p>
            <h2 className="section-title">Tous les métiers</h2>
          </div>
          <div className="categories-wrap" style={{ justifyContent: 'center' }}>
            {TRADES.map(trade => (
              <button
                key={trade}
                className="category-chip"
                onClick={() => navigate(`/artisans?trade=${trade}`)}
              >
                {tradeIcon(trade)} {trade}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="section" style={{ background: 'var(--c-surface)', borderTop: '1px solid var(--c-border)', borderBottom: '1px solid var(--c-border)' }}>
        <div className="container">
          <div style={{ marginBottom: 48, textAlign: 'center' }}>
            <p className="section-label">Comment ça marche</p>
            <h2 className="section-title">Simple comme bonjour</h2>
          </div>
          <div className="features-grid">
            {[
              { icon: '🔍', title: 'Recherchez', desc: 'Cherchez un artisan par métier, ville ou nom. Des centaines de profils vérifiés disponibles.' },
              { icon: '👀', title: 'Consultez les profils', desc: 'Lisez les avis, services proposés, disponibilités et coordonnées de chaque artisan.' },
              { icon: '💬', title: 'Contactez directement', desc: 'Envoyez un message instantané à l\'artisan et discutez de votre projet en temps réel.' },
              { icon: '✅', title: 'Travail réalisé', desc: 'L\'artisan intervient et vous laissez un avis pour aider la communauté.' },
            ].map((f, i) => (
              <div key={i} className="feature-card">
                <div className="feature-icon">{f.icon}</div>
                <h3 className="feature-title">{f.title}</h3>
                <p className="feature-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section">
        <div className="container">
          <div style={{
            background: 'linear-gradient(135deg, var(--c-primary) 0%, var(--c-primary-dark) 100%)',
            borderRadius: 'var(--radius-xl)',
            padding: '64px 48px',
            textAlign: 'center',
            color: '#fff',
            position: 'relative',
            overflow: 'hidden',
          }}>
            <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle, rgba(255,255,255,.06) 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
            <h2 style={{ fontSize: 'clamp(26px,4vw,44px)', fontWeight: 800, marginBottom: 16, position: 'relative' }}>
              Vous êtes artisan ?
            </h2>
            <p style={{ fontSize: 18, opacity: .85, marginBottom: 32, maxWidth: 520, margin: '0 auto 32px', position: 'relative' }}>
              Rejoignez notre plateforme et trouvez de nouveaux clients dans votre région.
              Inscription gratuite et rapide.
            </p>
            <div style={{ position: 'relative', display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/register" className="btn btn-lg" style={{ background: '#fff', color: 'var(--c-primary)', fontWeight: 700 }}>
                Créer mon profil gratuitement
              </Link>
              <Link to="/artisans" className="btn btn-lg" style={{ background: 'transparent', color: '#fff', border: '2px solid rgba(255,255,255,.5)' }}>
                Voir les artisans
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <div className="logo-text">🔨 ArtisanConnect</div>
              <p>La plateforme qui connecte artisans qualifiés et clients au Maroc. Simple, rapide et fiable.</p>
            </div>
            {[
              { title: 'Plateforme', links: [['Accueil','/'],['Artisans','/artisans'],['S\'inscrire','/register']] },
              { title: 'Artisans',   links: [['Électriciens','/artisans?trade=Électricien'],['Plombiers','/artisans?trade=Plombier'],['Menuisiers','/artisans?trade=Menuisier']] },
              { title: 'Villes',     links: [['Casablanca','/artisans?location=Casablanca'],['Rabat','/artisans?location=Rabat'],['Marrakech','/artisans?location=Marrakech']] },
            ].map((col, i) => (
              <div key={i} className="footer-col">
                <h5>{col.title}</h5>
                {col.links.map(([label, href]) => (
                  <Link key={label} to={href}>{label}</Link>
                ))}
              </div>
            ))}
          </div>
          <div className="footer-bottom">
            <p>© {new Date().getFullYear()} ArtisanConnect — Tous droits réservés</p>
          </div>
        </div>
      </footer>
    </>
  )
}

function tradeIcon(trade) {
  const icons = { Électricien: '⚡', Plombier: '🔧', Menuisier: '🪚', Peintre: '🎨', Carreleur: '🏗️', Serrurier: '🔑', Maçon: '🧱', Climatisation: '❄️' }
  return icons[trade] || '⚒️'
}
