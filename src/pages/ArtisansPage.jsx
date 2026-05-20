import React, { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { artisanAPI } from '../services/api'
import ArtisanCard from '../components/ArtisanCard'

const TRADES = ['Électricien','Plombier','Menuisier','Peintre','Carreleur','Serrurier','Maçon','Climatisation']

export default function ArtisansPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [artisans, setArtisans] = useState([])
  const [meta,     setMeta]     = useState(null)
  const [loading,  setLoading]  = useState(true)
  const [page,     setPage]     = useState(1)

  const [filters, setFilters] = useState({
    name:     searchParams.get('name')     || '',
    trade:    searchParams.get('trade')    || '',
    location: searchParams.get('location') || '',
  })

  const doFetch = useCallback(async (f, pg = 1) => {
    setLoading(true)
    try {
      const { data } = await artisanAPI.list({ ...f, page: pg, per_page: 12 })
      setArtisans(data.data || [])
      setMeta({
        total:        data.total,
        last_page:    data.last_page,
        current_page: data.current_page,
      })
    } catch {
      setArtisans([])
    } finally {
      setLoading(false)
    }
  }, [])

  /* Réagir aux query params (liens directs) */
  useEffect(() => {
    const f = {
      name:     searchParams.get('name')     || '',
      trade:    searchParams.get('trade')    || '',
      location: searchParams.get('location') || '',
    }
    setFilters(f)
    setPage(1)
    doFetch(f, 1)
  }, [searchParams, doFetch])

  const handleSearch = (e) => {
    e.preventDefault()
    const params = {}
    if (filters.name)     params.name     = filters.name
    if (filters.trade)    params.trade    = filters.trade
    if (filters.location) params.location = filters.location
    setSearchParams(params)
  }

  const clearFilters = () => {
    setFilters({ name: '', trade: '', location: '' })
    setSearchParams({})
  }

  const goPage = (pg) => {
    setPage(pg)
    doFetch(filters, pg)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const hasFilters = filters.name || filters.trade || filters.location

  return (
    <div className="page-top">
      <div className="container">

        {/* Titre */}
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 'clamp(22px,4vw,36px)', fontWeight: 800, marginBottom: 6 }}>
            Nos artisans
          </h1>
          <p style={{ color: 'var(--c-text-2)', fontSize: 15 }}>
            {meta
              ? `${meta.total} artisan${meta.total > 1 ? 's' : ''} trouvé${meta.total > 1 ? 's' : ''}`
              : 'Chargement…'}
          </p>
        </div>

        {/* Barre de filtres */}
        <form className="filter-bar" onSubmit={handleSearch} style={{ marginBottom: 28 }}>
          <input className="form-input" placeholder="🔍 Nom…"
            value={filters.name} onChange={e => setFilters(f => ({ ...f, name: e.target.value }))}
            style={{ flex: 1, minWidth: 140 }} />

          <select className="form-select" value={filters.trade}
            onChange={e => setFilters(f => ({ ...f, trade: e.target.value }))}
            style={{ minWidth: 160 }}>
            <option value="">⚒️ Tous les métiers</option>
            {TRADES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>

          <input className="form-input" placeholder="📍 Ville…"
            value={filters.location} onChange={e => setFilters(f => ({ ...f, location: e.target.value }))}
            style={{ flex: 1, minWidth: 120 }} />

          <button type="submit" className="btn btn-primary">Filtrer</button>

          {hasFilters && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={clearFilters}>
              ✕ Effacer
            </button>
          )}
        </form>

        {/* Chips catégories */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 28 }}>
          {TRADES.map(t => (
            <button key={t}
              className={`category-chip${filters.trade === t ? ' active' : ''}`}
              onClick={() => setSearchParams({ trade: t })}>
              {t}
            </button>
          ))}
        </div>

        {/* Grille */}
        {loading ? (
          <div className="page-loader"><div className="spinner" /></div>
        ) : artisans.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <h3>Aucun artisan trouvé</h3>
            <p>Essayez avec d'autres critères de recherche.</p>
            {hasFilters && (
              <button className="btn btn-outline" style={{ marginTop: 16 }} onClick={clearFilters}>
                Effacer les filtres
              </button>
            )}
          </div>
        ) : (
          <div className="artisan-grid">
            {artisans.map(a => <ArtisanCard key={a.id} artisan={a} />)}
          </div>
        )}

        {/* Pagination */}
        {meta && meta.last_page > 1 && (
          <div className="pagination">
            <button className="page-btn" onClick={() => goPage(page - 1)} disabled={page === 1}>‹</button>
            {Array.from({ length: meta.last_page }, (_, i) => i + 1)
              .filter(pg => pg === 1 || pg === meta.last_page || Math.abs(pg - page) <= 2)
              .reduce((acc, pg, idx, arr) => {
                if (idx > 0 && pg - arr[idx - 1] > 1) acc.push('…')
                acc.push(pg)
                return acc
              }, [])
              .map((pg, i) =>
                pg === '…'
                  ? <span key={i} style={{ padding: '0 4px', color: 'var(--c-text-3)' }}>…</span>
                  : <button key={pg} className={`page-btn${pg === page ? ' active' : ''}`}
                      onClick={() => goPage(pg)}>{pg}</button>
              )
            }
            <button className="page-btn" onClick={() => goPage(page + 1)} disabled={page === meta.last_page}>›</button>
          </div>
        )}
      </div>
    </div>
  )
}
