const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000'
const TOKEN_KEY = 'mezura_token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

type ApiOptions = {
  method?: string
  body?: string
  headers?: Record<string, string>
}

export async function api<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...options.headers,
  }

  const token = getToken()
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers })
  } catch {
    throw new ApiError(0, 'Impossible de joindre le serveur. Vérifie que le backend est lancé.')
  }

  if (!response.ok) {
    let message = 'Une erreur est survenue'
    try {
      const data = await response.json()
      if (typeof data?.message === 'string') {
        message = data.message
      } else if (Array.isArray(data?.message)) {
        message = data.message.join(', ')
      }
    } catch {
      // réponse sans JSON
    }

    if (response.status === 401) {
      clearToken()
      window.dispatchEvent(new Event('mezura:unauthorized'))
    }
    throw new ApiError(response.status, message)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}
