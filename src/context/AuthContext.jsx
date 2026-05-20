import React, { createContext, useContext, useState, useCallback } from 'react'
import { authAPI } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(() => {
    try { return JSON.parse(localStorage.getItem('user')) } catch { return null }
  })
  const [token,   setToken]   = useState(() => localStorage.getItem('token') || null)
  const [loading, setLoading] = useState(false)

  const persistAuth = (tok, usr) => {
    localStorage.setItem('token', tok)
    localStorage.setItem('user',  JSON.stringify(usr))
    setToken(tok)
    setUser(usr)
  }

  const login = useCallback(async (email, password) => {
    setLoading(true)
    try {
      const { data } = await authAPI.login({ email, password })
      persistAuth(data.token, data.user)
      return { ok: true }
    } catch (e) {
      return { ok: false, error: e.response?.data?.message || 'Identifiants incorrects.' }
    } finally {
      setLoading(false)
    }
  }, [])

  const register = useCallback(async (formData) => {
    setLoading(true)
    try {
      const { data } = await authAPI.register(formData)
      persistAuth(data.token, data.user)
      return { ok: true }
    } catch (e) {
      return {
        ok:     false,
        errors: e.response?.data?.errors || {},
        error:  e.response?.data?.message || "Erreur lors de l'inscription.",
      }
    } finally {
      setLoading(false)
    }
  }, [])

  const logout = useCallback(async () => {
    try { await authAPI.logout() } catch {}
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }, [])

  const updateUser = useCallback((newUser) => {
    setUser(newUser)
    localStorage.setItem('user', JSON.stringify(newUser))
  }, [])

  const refreshMe = useCallback(async () => {
    try {
      const { data } = await authAPI.me()
      updateUser(data)
    } catch {}
  }, [updateUser])

  return (
    <AuthContext.Provider value={{
      user, token, loading,
      login, register, logout, updateUser, refreshMe,
      isArtisan: user?.role === 'artisan',
      isClient:  user?.role === 'client',
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
