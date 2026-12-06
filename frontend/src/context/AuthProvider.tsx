import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react'
import { AuthContext, type SessionStatus } from './AuthContext'
import { getSession, login } from '../services/authService'
import { clearSession, getToken, getTokenExpiration, saveSession, subscribeToSession } from '../services/session'
import { isRole, type AuthUser } from '../types/auth'

interface CheckedSession {
  token: string
  attempt: number
  user: AuthUser | null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const token = useSyncExternalStore(subscribeToSession, getToken)
  const [attempt, setAttempt] = useState(0)
  const [checked, setChecked] = useState<CheckedSession | null>(null)
  const current = checked?.token === token && checked.attempt === attempt ? checked : null

  useEffect(() => {
    if (!token) return
    const controller = new AbortController()
    const expiration = getTokenExpiration(token)
    let expirationTimer: number | undefined

    const scheduleExpiration = () => {
      const remaining = (expiration ?? 0) - Date.now()
      if (remaining <= 0) clearSession(token)
      else expirationTimer = window.setTimeout(scheduleExpiration, Math.min(remaining, 2_147_483_647))
    }

    scheduleExpiration()
    if (getToken() === token && !current) {
      void getSession(controller.signal)
        .then((user) => {
          if (controller.signal.aborted || getToken() !== token) return
          if (!isRole(user.role)) {
            clearSession(token)
            return
          }
          setChecked({ token, attempt, user })
        })
        .catch(() => {
          if (!controller.signal.aborted && getToken() === token) {
            setChecked({ token, attempt, user: null })
          }
        })
    }

    return () => {
      controller.abort()
      window.clearTimeout(expirationTimer)
    }
  }, [attempt, current, token])

  const user = current?.user ?? null
  let status: SessionStatus = 'anonymous'
  if (token) {
    status = user ? 'authenticated' : current ? 'unavailable' : 'checking'
  }

  async function signIn(email: string, password: string, rememberMe: boolean) {
    const response = await login(email, password)
    if (!isRole(response.role) || !response.token || (getTokenExpiration(response.token) ?? 0) <= Date.now()) {
      throw new Error('The server returned an invalid session. Please try again.')
    }
    const identity: AuthUser = {
      userId: response.userId, fullName: response.fullName, email: response.email, role: response.role,
    }
    setChecked({ token: response.token, attempt, user: identity })
    saveSession(response.token, identity, rememberMe)
    return identity
  }

  function logout() {
    setChecked(null)
    clearSession()
  }

  return (
    <AuthContext.Provider value={{ status, user, signIn, logout, retry: () => setAttempt((value) => value + 1) }}>
      {children}
    </AuthContext.Provider>
  )
}
