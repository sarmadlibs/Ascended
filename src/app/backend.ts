import type { LogsPayload, ProfilePayload, ProgramPayload } from './models'

export const AUTH_BASE_URL = 'https://ascended-auth.afzalsarmad77.workers.dev'
export const AI_COACH_BASE_URL = 'https://ascended-ai.afzalsarmad77.workers.dev'
export const TOKEN_STORAGE_KEY = 'ascended_token'

export type Plan = 'yearly' | 'monthly'
export type Entitlement = {
  plan: Plan
  status: 'active' | 'past_due' | 'canceled'
  periodEnd: string
  stripeCustomerId: string
  stripeSubscriptionId: string
}
export type Account = { email: string; userId: string; ent: Entitlement | null }
export type BackendConfig = { google: boolean; billing: boolean }
type TokenResponse = { token: string; email: string }

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

let onUnauthorized: ((message: string) => void) | undefined

export function setUnauthorizedHandler(handler?: (message: string) => void) {
  onUnauthorized = handler
}

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY)
  } catch {
    return null
  }
}

export function storeToken(token: string) {
  localStorage.setItem(TOKEN_STORAGE_KEY, token)
}

export function clearStoredToken() {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
  } catch {
    // The app is still signed out in memory when storage is unavailable.
  }
}

async function request<T>(path: string, init: RequestInit = {}, authenticated = false): Promise<T> {
  const headers = new Headers(init.headers)
  headers.set('Accept', 'application/json')
  if (init.body) headers.set('Content-Type', 'application/json')
  if (authenticated) {
    const token = getStoredToken()
    if (!token) throw new ApiError('Authentication required', 401)
    headers.set('Authorization', `Bearer ${token}`)
  }

  let response: Response
  try {
    response = await fetch(`${AUTH_BASE_URL}${path}`, { ...init, headers })
  } catch {
    throw new ApiError('Unable to reach Ascended. Check your connection and try again.', 0)
  }

  const text = await response.text()
  let data: unknown = {}
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = {}
    }
  }
  if (!response.ok) {
    const message = typeof data === 'object' && data !== null && 'error' in data && typeof data.error === 'string'
      ? data.error
      : response.statusText
    if (response.status === 401 && authenticated) {
      clearStoredToken()
      onUnauthorized?.(message)
    }
    throw new ApiError(message, response.status)
  }
  return data as T
}

// GET /profile, /program and /logs answer { [kind]: document | null }.
async function getDocument<T>(kind: 'profile' | 'program' | 'logs'): Promise<Partial<T>> {
  const data = await request<Partial<Record<typeof kind, unknown>>>(`/${kind}`, {}, true)
  const document = data[kind]
  return document && typeof document === 'object' ? document as Partial<T> : {}
}

export const backend = {
  config: () => request<BackendConfig>('/config'),
  signup: (email: string, password: string) => request<TokenResponse>('/signup', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  }),
  signin: (email: string, password: string) => request<TokenResponse>('/signin', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  }),
  signout: () => request<{ ok?: true }>('/signout', { method: 'POST' }, true),
  me: () => request<Account>('/me', {}, true),
  getProfile: () => getDocument<ProfilePayload>('profile'),
  putProfile: (profile: ProfilePayload) => request<ProfilePayload | { ok: true }>('/profile', {
    method: 'PUT',
    body: JSON.stringify({ profile }),
  }, true),
  getProgram: () => getDocument<ProgramPayload>('program'),
  putProgram: (program: ProgramPayload) => request<ProgramPayload | { ok: true }>('/program', {
    method: 'PUT',
    body: JSON.stringify({ program }),
  }, true),
  getLogs: () => getDocument<LogsPayload>('logs'),
  postLogs: (logs: LogsPayload) => request<LogsPayload | { ok: true }>('/logs', {
    method: 'POST',
    body: JSON.stringify({ logs }),
  }, true),
  checkout: (plan: Plan) => request<{ url: string }>('/billing/checkout', {
    method: 'POST',
    body: JSON.stringify({ plan }),
  }, true),
  portal: () => request<{ url: string }>('/billing/portal', {
    method: 'POST',
  }, true),
}

export function beginGoogleSignIn() {
  const from = encodeURIComponent(window.location.origin)
  window.location.assign(`${AUTH_BASE_URL}/auth/google/start?from=${from}`)
}

export function consumeGoogleFragment() {
  const params = new URLSearchParams(window.location.hash.slice(1))
  const token = params.get('googletoken')
  const error = params.get('googleerror')
  if (!token && !error) return { token: null, error: null }
  window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`)
  if (token) storeToken(token)
  return { token, error: error ? googleErrorMessage(error) : null }
}

function googleErrorMessage(code: string) {
  switch (code) {
    case 'cancelled': return 'Google sign-in was cancelled.'
    case 'conflict': return 'This email is already linked to a different Google account. Sign in with your email and password.'
    case 'unverified': return 'Your Google email address is not verified yet. Verify it with Google, or sign in with email.'
    case 'unavailable': return 'Google sign-in is not available right now. Sign in with email instead.'
    default: return 'Google sign-in did not finish. Try again, or sign in with email.'
  }
}
