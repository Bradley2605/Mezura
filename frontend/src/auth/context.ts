import { createContext } from 'react'
import type { User } from '../types'

export type AuthContextValue = {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (nom: string, email: string, password: string) => Promise<void>
  updateProfile: (nom: string, email: string) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
