import React, { createContext, useContext, useState, useEffect } from 'react'
import { api } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [token, setToken]     = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored     = localStorage.getItem('soc_token')
    const storedUser = localStorage.getItem('soc_user')
    if (stored && storedUser) {
      setToken(stored)
      setUser(JSON.parse(storedUser))
      api.defaults.headers.common['Authorization'] = `Bearer ${stored}`
    }
    setLoading(false)
  }, [])

  const login = async (creds) => {
    const res = await api.post('/auth/login', creds)
    const { access_token, user: u } = res.data
    setToken(access_token)
    setUser(u)
    localStorage.setItem('soc_token', access_token)
    localStorage.setItem('soc_user', JSON.stringify(u))
    api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`
  }

  const logout = () => {
    setToken(null)
    setUser(null)
    localStorage.removeItem('soc_token')
    localStorage.removeItem('soc_user')
    delete api.defaults.headers.common['Authorization']
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
