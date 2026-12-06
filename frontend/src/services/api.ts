import { clearSession, getToken, getTokenExpiration } from './session'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')

interface ApiOptions extends RequestInit {
  authenticated?: boolean
}

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

function responseMessage(status: number, body: unknown): string {
  if (status >= 500) return 'The server could not complete the request. Please try again.'
  if (typeof body === 'string' && body.trim() && !body.trimStart().startsWith('<')) {
    return body
  }
  if (body && typeof body === 'object') {
    if ('detail' in body && typeof body.detail === 'string') return body.detail
    if ('message' in body && typeof body.message === 'string') return body.message
  }
  if (status === 401) return 'Your session has ended. Please sign in again.'
  if (status === 403) return 'You do not have access to this resource.'
  return `The request failed (HTTP ${status}).`
}

export async function apiRequest<T>(
  endpoint: string,
  { authenticated = true, ...options }: ApiOptions = {},
): Promise<T> {
  const token = authenticated ? getToken() : null
  if (token && (getTokenExpiration(token) ?? 0) <= Date.now()) {
    clearSession(token)
    throw new ApiError(401, 'Your session has ended. Please sign in again.')
  }

  const headers = new Headers(options.headers)
  if (typeof options.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  if (token) headers.set('Authorization', `Bearer ${token}`)

  let response: Response | undefined
  let body: unknown
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, { ...options, headers })
    if (response.status === 401 && token) clearSession(token)
    const text = await response.text()
    if (text) {
      body = response.headers.get('Content-Type')?.includes('json') ? JSON.parse(text) : text
    }
  } catch (error) {
    if (options.signal?.aborted) throw error
    if (error instanceof SyntaxError && response && !response.ok) {
      throw new ApiError(response.status, responseMessage(response.status, undefined))
    }
    throw new ApiError(0, 'Unable to read the server response. Check your connection and try again.')
  }
  if (!response.ok) throw new ApiError(response.status, responseMessage(response.status, body))
  return body as T
}
