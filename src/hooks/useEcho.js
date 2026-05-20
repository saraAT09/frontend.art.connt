import { useEffect, useRef } from 'react'

let echoInstance = null

function initEcho() {
  if (echoInstance) return echoInstance
  try {
    // Pusher + Laravel Echo doivent être chargés via npm
    // npm install --save laravel-echo pusher-js
    const Echo  = require('laravel-echo').default
    window.Pusher = require('pusher-js')

    echoInstance = new Echo({
      broadcaster:    'pusher',
      key:            import.meta.env.VITE_PUSHER_APP_KEY,
      cluster:        import.meta.env.VITE_PUSHER_APP_CLUSTER || 'eu',
      encrypted:      true,
      authEndpoint:   `${import.meta.env.VITE_APP_URL || 'http://localhost:8000'}/broadcasting/auth`,
      auth: {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      },
    })
  } catch (e) {
    console.warn('[Echo] Pusher non configuré, temps réel désactivé.', e.message)
    return null
  }
  return echoInstance
}

/**
 * Écoute le canal privé chat.{userId} pour les nouveaux messages
 * @param {number|null} userId  - ID de l'utilisateur connecté
 * @param {Function}    onMsg   - callback({ id, body, sender_id, sender_name, created_at })
 */
export default function useEcho(userId, onMsg) {
  const cbRef = useRef(onMsg)
  cbRef.current = onMsg

  useEffect(() => {
    if (!userId || !import.meta.env.VITE_PUSHER_APP_KEY) return

    const echo = initEcho()
    if (!echo) return

    const channel = echo.private(`chat.${userId}`)
    channel.listen('.new-message', (data) => cbRef.current(data))

    return () => {
      try { echo.leave(`chat.${userId}`) } catch {}
    }
  }, [userId])
}
