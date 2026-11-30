import { createContext, useEffect, useState } from 'react'
import api from '../api/axios'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const handleUnauthorized = () => {
      setToken(null)
      setUser(null)
      setLoading(false)
    }

    window.addEventListener('novacart:unauthorized', handleUnauthorized)
    return () => {
      window.removeEventListener('novacart:unauthorized', handleUnauthorized)
    }
  }, [])

  useEffect(() => {
    const loadUser = async () => {
      if (!token) {
        setUser(null)
        setLoading(false)
        return
      }

      setLoading(true)
      try {
        const response = await api.get('/api/users/me')
        setUser(response.data)
      } catch {
        setToken(null)
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    loadUser()
  }, [token])

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token)
    } else {
      localStorage.removeItem('token')
    }
  }, [token])

  const login = async (identifier, password) => {
    const response = await api.post('/api/auth/login', { identifier, password })
    const receivedToken =
      typeof response.data === 'string'
        ? response.data
        : response.data?.token || response.data?.accessToken

    if (!receivedToken) {
      throw new Error('Authentication token was not returned by server.')
    }

    setToken(receivedToken)
    return receivedToken
  }

  const logout = () => {
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        isAuthenticated: Boolean(token),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}