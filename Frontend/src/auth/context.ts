import { createContext, useContext } from 'react'
import type { Session } from '../api'
import type { User } from '../types'

export interface AuthState {
  user: User | null
  signIn: (session: Session) => void
  signOut: () => void
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth(): AuthState {
  const state = useContext(AuthContext)
  if (!state) throw new Error('useAuth must be used inside AuthProvider')
  return state
}

export const homePath = (user: User | null) => (!user ? '/login' : user.role === 'admin' ? '/admin' : '/vacations')
