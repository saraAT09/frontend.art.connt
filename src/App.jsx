// frontend/src/App.jsx
import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { NotificationProvider } from './context/NotificationContext'

import Navbar        from './components/layout/Navbar'
import Home          from './pages/Home'
import ArtisansPage  from './pages/ArtisansPage'
import ArtisanDetail from './pages/ArtisanDetail'
import Login         from './pages/auth/Login'
import Register      from './pages/auth/Register'
import Dashboard     from './pages/dashboard/Dashboard'
import MessagesPage  from './pages/dashboard/MessagesPage'
import ProfilePage   from './pages/dashboard/ProfilePage'
import ChatPage      from './pages/ChatPage'

function PrivateRoute({ children }) {
  const { token } = useAuth()
  return token ? children : <Navigate to="/login" replace />
}

function GuestRoute({ children }) {
  const { token } = useAuth()
  return token ? <Navigate to="/dashboard" replace /> : children
}

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <BrowserRouter>
          <Navbar />
          <Routes>
            <Route path="/"             element={<Home />} />
            <Route path="/artisans"     element={<ArtisansPage />} />
            <Route path="/artisans/:id" element={<ArtisanDetail />} />
            <Route path="/login"        element={<GuestRoute><Login /></GuestRoute>} />
            <Route path="/register"     element={<GuestRoute><Register /></GuestRoute>} />
            <Route path="/dashboard"    element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/messages"     element={<PrivateRoute><MessagesPage /></PrivateRoute>} />
            <Route path="/messages/:id" element={<PrivateRoute><ChatPage /></PrivateRoute>} />
            <Route path="/profile"      element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
            <Route path="*"             element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </NotificationProvider>
    </AuthProvider>
  )
}
