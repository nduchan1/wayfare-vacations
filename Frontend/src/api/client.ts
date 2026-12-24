import type { FieldErrors } from '../types'

const TOKEN_KEY = 'wayfare.token'

export class ApiError extends Error {
  readonly status: number
  readonly fields: FieldErrors

  constructor(status: number, message: string, fields: FieldErrors = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fields = fields
  }
}

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
  /** Runs the callback when another tab logs in or out. Returns a function that stops listening. */
  onChangeInOtherTab: (callback: () => void) => {
    const listener = (event: StorageEvent) => {
      if (event.key === TOKEN_KEY || event.key === null) callback()
    }
    window.addEventListener('storage', listener)
    return () => window.removeEventListener('storage', listener)
  },
}

let onSessionExpired = () => {}

/** Called when the server no longer accepts the saved token. */
export function setSessionExpiredHandler(handler: () => void) {
  onSessionExpired = handler
}

interface Options {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: object | FormData
  signal?: AbortSignal
}

export async function request(path: string, { method = 'GET', body, signal }: Options = {}): Promise<Response> {
  const headers = new Headers()
  const token = tokenStore.get()
  if (token) headers.set('Authorization', `Bearer ${token}`)
  const isForm = body instanceof FormData
  if (body && !isForm) headers.set('Content-Type', 'application/json')

  let response: Response
  try {
    response = await fetch(`/api${path}`, { method, headers, body: isForm ? body : body && JSON.stringify(body), signal })
  } catch (err) {
    if (signal?.aborted) throw err
    throw new ApiError(0, 'The server cannot be reached. Please check that it is running and try again.')
  }
  if (response.ok) return response

  const data = (await response.json().catch(() => null)) as { error?: string; fields?: FieldErrors } | null
  if (response.status === 401 && token) onSessionExpired()
  throw new ApiError(response.status, data?.error ?? 'The server is not available right now. Please try again.', data?.fields)
}

export async function requestJson<T>(path: string, options?: Options): Promise<T> {
  return (await request(path, options)).json() as Promise<T>
}

export const errorMessage = (err: unknown) => (err instanceof Error ? err.message : 'Something went wrong')
