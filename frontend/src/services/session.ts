import type { AuthUser } from '../types/auth'

const sessionChanged = 'agridemand:session-changed'

export function getToken(): string | null {
  return localStorage.getItem('token') ?? sessionStorage.getItem('token')
}

export function getTokenExpiration(token: string): number | null {
  try {
    const payload = token.split('.')[1]
    const { exp } = JSON.parse(atob(payload.replaceAll('-', '+').replaceAll('_', '/')))
    return typeof exp === 'number' && Number.isFinite(exp) ? exp * 1000 : null
  } catch {
    return null
  }
}

function removeStoredSession() {
  for (const storage of [localStorage, sessionStorage]) {
    storage.removeItem('token')
    storage.removeItem('user')
  }
}

export function saveSession(token: string, user: AuthUser, rememberMe: boolean) {
  removeStoredSession()
  const storage = rememberMe ? localStorage : sessionStorage
  storage.setItem('user', JSON.stringify(user))
  storage.setItem('token', token)
  window.dispatchEvent(new Event(sessionChanged))
}

export function clearSession(expectedToken?: string) {
  if (expectedToken !== undefined && getToken() !== expectedToken) return
  removeStoredSession()
  window.dispatchEvent(new Event(sessionChanged))
}

export function subscribeToSession(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === 'token' || event.key === null) onChange()
  }
  window.addEventListener(sessionChanged, onChange)
  window.addEventListener('storage', onStorage)
  return () => {
    window.removeEventListener(sessionChanged, onChange)
    window.removeEventListener('storage', onStorage)
  }
}
