
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react'

import { authService } from '../services/authService'

const AuthContext = createContext(null)

const TOKEN_KEY = 'ocai_token'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Restore authenticated session on application startup.
  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem(TOKEN_KEY)

      if (!token) {
        setLoading(false)
        return
      }

      try {
        const currentUser = await authService.getMe()
        setUser(currentUser)
      } catch (error) {
        localStorage.removeItem(TOKEN_KEY)
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    restoreSession()
  }, [])

  // Login
  const login = async (credentials) => {
    const result = await authService.login(credentials)

    localStorage.setItem(TOKEN_KEY, result.token)
    setUser(result.user)

    return result.user
  }

  // Register and automatically authenticate.
  const register = async (userData) => {
    const result = await authService.register(userData)

    localStorage.setItem(TOKEN_KEY, result.token)
    setUser(result.user)

    return result.user
  }

  // Logout
  const logout = () => {
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }

  return context
}
