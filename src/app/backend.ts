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

export type CoachContext = {
  level?: string
  goal?: string
  coachName?: string
  coachTone?: string
  currentDay?: string
  recentSessions?: Array<{ title: string; completedAt: string; duration: number }>
}

export type CoachReply = { reply: string; model?: string }

/*
 * Live AI coach. POSTs to the ascended-ai proxy (Groq gpt-oss-20b for
 * chat mode). The proxy is public and needs no auth token; the Groq key
 * lives server-side in the Worker, so no secret ever appears here.
 * Callers must run safetyGate on the question first and never send a
 * gated question here. A failed or timed-out call throws ApiError and
 * the caller falls back to a canned response, stated plainly.
 */
const COACH_TIMEOUT_MS = 20000

async function requestCoachReply(question: string, context: CoachContext): Promise<CoachReply> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), COACH_TIMEOUT_MS)
  try {
    const response = await fetch(AI_COACH_BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'chat',
        mode: 'chat',
        question,
        messages: [{ role: 'user', content: question }],
        context,
      }),
      signal: controller.signal,
    })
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
      throw new ApiError(message || 'The live coach could not be reached.', response.status)
    }
    const reply = typeof data === 'object' && data !== null && 'reply' in data && typeof data.reply === 'string'
      ? data.reply
      : typeof data === 'object' && data !== null && 'answer' in data && typeof data.answer === 'string'
        ? data.answer
        : ''
    if (!reply.trim()) throw new ApiError('The live coach returned an empty reply.', response.status)
    const model = typeof data === 'object' && data !== null && 'model' in data && typeof data.model === 'string'
      ? data.model
      : undefined
    return { reply, model }
  } catch (error) {
    if (error instanceof ApiError) throw error
    throw new ApiError('The live coach could not be reached. Check your connection and try again.', 0)
  } finally {
    clearTimeout(timer)
  }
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
  getProfile: () => request<Partial<ProfilePayload>>('/profile', {}, true),
  putProfile: (profile: ProfilePayload) => request<ProfilePayload | { ok: true }>('/profile', {
    method: 'PUT',
    body: JSON.stringify({ profile }),
  }, true),
  getProgram: () => request<Partial<ProgramPayload>>('/program', {}, true),
  putProgram: (program: ProgramPayload) => request<ProgramPayload | { ok: true }>('/program', {
    method: 'PUT',
    body: JSON.stringify({ program }),
  }, true),
  getLogs: () => request<Partial<LogsPayload>>('/logs', {}, true),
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
  askCoach: (question: string, context: CoachContext) => requestCoachReply(question, context),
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
  return { token, error }
}
