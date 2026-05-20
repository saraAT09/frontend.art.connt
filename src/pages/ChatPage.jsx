// frontend/src/pages/ChatPage.jsx  (version with Echo real-time)
import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { messageAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import useEcho from '../hooks/useEcho'

export default function ChatPage() {
  const { id }    = useParams()
  const { user }  = useAuth()
  const navigate  = useNavigate()

  const [messages,  setMessages]  = useState([])
  const [other,     setOther]     = useState(null)
  const [text,      setText]      = useState('')
  const [loading,   setLoading]   = useState(true)
  const [sending,   setSending]   = useState(false)
  const bottomRef  = useRef(null)
  const inputRef   = useRef(null)

  const scrollBottom = useCallback(() => {
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50)
  }, [])

  useEffect(() => {
    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'
    fetch(`${apiBase}/artisans/${id}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    }).then(r => r.ok ? r.json() : null).then(d => { if (d) setOther(d) }).catch(() => {})
  }, [id])

  const loadMessages = useCallback(async () => {
    try {
      const { data } = await messageAPI.getMessages(id)
      setMessages(data)
    } catch {}
  }, [id])

  useEffect(() => {
    setLoading(true)
    loadMessages().finally(() => { setLoading(false); scrollBottom() })
    const interval = setInterval(loadMessages, 8000)
    return () => clearInterval(interval)
  }, [id, loadMessages, scrollBottom])

  useEffect(() => { scrollBottom() }, [messages, scrollBottom])

  useEcho(user?.id, (data) => {
    if (String(data.sender_id) === String(id)) {
      setMessages(prev => {
        if (prev.find(m => m.id === data.id)) return prev
        return [...prev, { id: data.id, body: data.body, is_mine: false, read: false, created_at: data.created_at }]
      })
    }
  })


  const handleSend = async () => {
  if (!text.trim()) return

  try {
    const { data } = await messageAPI.send({
      receiver_id: id,
      body: text
    })

    // 🔥 IMPORTANT : utiliser réponse backend
    setMessages(prev => [...prev, data])
    setText('')

  } catch (e) {
    console.log("SEND ERROR", e)
  }
}
  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() }
  }

  const initials = name => name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?'
  const fmtTime  = d    => new Date(d).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
  const fmtDate  = d    => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })

  return (
    <div className="chat-layout">
      <div className="conv-list">
        <div className="conv-list-header" style={{ display:'flex', alignItems:'center', gap:8 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/messages')}>‹ Retour</button>
          <h3 style={{ fontSize:15 }}>Messages</h3>
        </div>
        {other && (
          <div className="conv-item active">
            {other.photo
              ? <img src={other.photo} alt="" className="conv-avatar" />
              : <div className="conv-avatar-placeholder">{initials(other.name)}</div>}
            <div className="conv-info">
              <div className="conv-name">{other.name}</div>
              <div className="conv-last" style={{ color:'var(--c-primary)', fontSize:11, fontWeight:600 }}>
                {other.profile?.trade || (other.role === 'client' ? 'Client' : '')}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="chat-window">
        <div className="chat-header">
          {other?.photo
            ? <img src={other.photo} alt="" className="conv-avatar" style={{ width:42, height:42 }} />
            : <div className="conv-avatar-placeholder" style={{ width:42, height:42 }}>{initials(other?.name || '?')}</div>}
          <div className="chat-header-info">
            <div className="chat-header-name">{other?.name || '…'}</div>
            <div className="chat-header-status">● En ligne</div>
          </div>
          <div style={{ display:'flex', gap:8 }}>
            {other?.phone && <a href={`tel:${other.phone}`} className="btn btn-ghost btn-sm">📞</a>}
            <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/artisans/${id}`)}>👤 Profil</button>
          </div>
        </div>

        <div className="messages-area">
          {loading ? (
            <div style={{ display:'flex', justifyContent:'center', alignItems:'center', flex:1 }}>
              <div className="spinner" />
            </div>
          ) : messages.length === 0 ? (
            <div className="empty-state" style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
              <div className="empty-icon">💬</div>
              <h3>Démarrez la conversation</h3>
              <p>Envoyez votre premier message à {other?.name || 'cet artisan'}</p>
            </div>
          ) : messages.map((m, i) => {
            const isMine   = m.is_mine
            const prev     = messages[i - 1]
            const showDate = i === 0 || fmtDate(prev.created_at) !== fmtDate(m.created_at)
            return (
              <React.Fragment key={m.id || i}>
                {showDate && (
                  <div style={{ textAlign:'center', fontSize:11, color:'var(--c-text-3)', padding:'8px 0', fontWeight:500 }}>
                    {fmtDate(m.created_at)}
                  </div>
                )}
                <div className={`msg-bubble ${isMine ? 'mine' : 'theirs'}`}>
                  <div className="msg-text">{m.body}</div>
                  <span className="msg-time">
                    {fmtTime(m.created_at)}
                    {isMine && <span style={{ marginLeft:4 }}>{m.read ? '✓✓' : '✓'}</span>}
                  </span>
                </div>
              </React.Fragment>
            )
          })}
          <div ref={bottomRef} />
        </div>

        <div className="chat-input-area">
          <textarea
            ref={inputRef}
            className="chat-input"
            placeholder="Écrivez votre message… (Entrée pour envoyer)"
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={handleKey}
            rows={1}
          />
          <button className="send-btn" onClick={handleSend} disabled={!text.trim() || sending}>
            {sending ? <span style={{ fontSize:14 }}>…</span> : '➤'}
          </button>
        </div>
      </div>
    </div>
  )
}
