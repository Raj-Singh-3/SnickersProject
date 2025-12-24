'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import Cookies from 'js-cookie'
import { login as loginApi, register as registerApi, getCurrentUser } from '@/lib/api'
import { toast } from 'react-toastify'

interface User {
  id: string
  name: string
  email: string
  role: 'buyer' | 'seller' | 'admin'
  isVerified?: boolean
}

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (data: any) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    const token = Cookies.get('token')
    if (token) {
      try {
        const userData = await getCurrentUser()
        setUser(userData)
      } catch (error) {
        Cookies.remove('token')
      }
    }
    setLoading(false)
  }

  const login = async (email: string, password: string) => {
    try {
      const data = await loginApi(email, password)
      Cookies.set('token', data.token, { expires: 7 })
      setUser(data.user)
      toast.success('Login successful!')
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Login failed')
      throw error
    }
  }

  const register = async (data: any) => {
    try {
      const response = await registerApi(data)
      Cookies.set('token', response.token, { expires: 7 })
      setUser(response.user)
      toast.success('Registration successful!')
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Registration failed')
      throw error
    }
  }

  const logout = () => {
    Cookies.remove('token')
    setUser(null)
    toast.info('Logged out')
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}






