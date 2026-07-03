import { createContext, useContext, useMemo, useState } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user')
    return stored ? JSON.parse(stored) : null
  })

  const login = async (email, password) => {
    const { data: tokens } = await api.post('/auth/signin', { email, password })
    localStorage.setItem('access_token', tokens.access_token)
    localStorage.setItem('refresh_token', tokens.refresh_token)
    const { data: profile } = await api.get('/auth/me')
    localStorage.setItem('user', JSON.stringify(profile))
    setUser(profile)
    return profile
  }

  const signup = async (email, username, password) => {
    await api.post('/auth/signup', { email, username, password })
  }

  const logout = async () => {
    try {
      await api.post('/auth/signout')
    } finally {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('user')
      setUser(null)
      window.location.href = '/signin'
    }
  }

  const value = useMemo(() => ({
    user,
    login,
    signup,
    logout,
    isAuthenticated: Boolean(localStorage.getItem('access_token') && user)
  }), [user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
