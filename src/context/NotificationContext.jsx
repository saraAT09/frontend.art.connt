import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { notifAPI } from '../services/api'
import { useAuth } from './AuthContext'

const NotifContext = createContext(null)

export function NotificationProvider({ children }) {
  const { token } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)

  const fetch = useCallback(async () => {
    if (!token) return
    try {
      const { data } = await notifAPI.list()
      setNotifications(data.notifications || [])
      setUnreadCount(data.unread_count || 0)
    } catch {}
  }, [token])

  useEffect(() => {
    if (!token) {
      setNotifications([])
      setUnreadCount(0)
      return
    }

    fetch()
    const id = setInterval(fetch, 15000)
    return () => clearInterval(id)
  }, [token, fetch])

  // ✅ LIRE = SUPPRIMER directement
  const markRead = async (id) => {
  try {
    await notifAPI.markRead(id) // doit faire DELETE
  } catch (e) {
    console.log(e)
  }

  // 🔥 recharge serveur (OBLIGATOIRE)
  const { data } = await notifAPI.list()
  setNotifications(data.notifications)
  setUnreadCount(data.unread_count)
}

  // ✅ TOUT SUPPRIMER
  const markAllRead = useCallback(async () => {
    try {
      await notifAPI.markAllRead()
    } catch {}

    setNotifications([])
    setUnreadCount(0)
  }, [])

  // 🔥 push realtime
  const push = useCallback((notif) => {
    setNotifications(prev => [notif, ...prev])
    setUnreadCount(prev => prev + 1)
  }, [])

  return (
    <NotifContext.Provider value={{
      notifications,
      unreadCount,
      markRead,
      markAllRead,
      push,
      refresh: fetch
    }}>
      {children}
    </NotifContext.Provider>
  )
}

export const useNotifications = () => useContext(NotifContext)