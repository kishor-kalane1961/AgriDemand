import { createContext, useContext } from 'react'
import type { AuthUser } from '../types/auth'

export type SessionStatus = 'checking' | 'anonymous' | 'authenticated' | 'unavailable'

interface AuthState {
  status: SessionStatus
  user: AuthUser | null
  signIn: (email: string, password: string, rememberMe: boolean) => Promise<AuthUser>
  logout: () => void
  retry: () => void
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth() {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('useAuth must be used inside AuthProvider')
  return auth
}
