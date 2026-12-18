import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { api, clearToken, getToken, setToken } from '../api/client'
import type { User } from '../types'
import { AuthContext } from './context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(() => Boolean(getToken()))

  useEffect(() => {
    if (!getToken()) {
      return
    }

    api<User>('/auth/me')
      .then(setUser)
      .catch(() => clearToken())
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    function handleUnauthorized() {
      setUser(null)
      setLoading(false)
    }

    window.addEventListener('mezura:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('mezura:unauthorized', handleUnauthorized)
  }, [])

  async function login(email: string, password: string) {
    const { access_token } = await api<{ access_token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    setToken(access_token)
    const me = await api<User>('/auth/me')
    setUser(me)
  }

  async function register(nom: string, email: string, password: string) {
    await api('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ nom, email, password }),
    })
    await login(email, password)
  }

  async function updateProfile(nom: string, email: string) {
    const updated = await api<User>('/auth/me', {
      method: 'PATCH',
      body: JSON.stringify({ nom, email }),
    })
    setUser(updated)
  }

  function logout() {
    clearToken()
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, updateProfile, logout }}
    >
      {children}
    </AuthContext.Provider>
  )
}
