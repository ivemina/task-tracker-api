const API_URL = import.meta.env.VITE_API_URL as string
const TOKEN_KEY = 'access_token'

export type User = { id: number; email: string }

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export function getToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

function setToken(token: string): void {
  sessionStorage.setItem(TOKEN_KEY, token)
}

export function clearToken(): void {
  sessionStorage.removeItem(TOKEN_KEY)
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  auth = false,
): Promise<T> {
  const headers = new Headers(options.headers)
  if (auth) {
    const token = getToken()
    if (token) headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${API_URL}${path}`, { ...options, headers })

  if (!response.ok) {
    let message = `Request failed (HTTP ${response.status})`
    try {
      const body = await response.json()
      if (typeof body.detail === 'string') {
        message = body.detail
      } else if (Array.isArray(body.detail) && body.detail[0]?.msg) {
        message = body.detail[0].msg
      }
    } catch {
      // The response had no JSON body, so keep the default message.
    }
    throw new ApiError(response.status, message)
  }

  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

export function register(email: string, password: string): Promise<User> {
  return request<User>('/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
}

export async function login(email: string, password: string): Promise<void> {
  const body = new URLSearchParams({ username: email, password })
  const data = await request<{ access_token: string }>('/login', {
    method: 'POST',
    body,
  })
  setToken(data.access_token)
}

export function getMe(): Promise<User> {
  return request<User>('/users/me', {}, true)
}

export type Task = {
  id: number
  title: string
  description: string | null
  completed: boolean
}

export function listTasks(): Promise<Task[]> {
  return request<Task[]>('/tasks', {}, true)
}

export function createTask(title: string): Promise<Task> {
  return request<Task>(
    '/tasks',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    },
    true,
  )
}

export function updateTask(
  id: number,
  changes: { title?: string; completed?: boolean },
): Promise<Task> {
  return request<Task>(
    `/tasks/${id}`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(changes),
    },
    true,
  )
}

export function deleteTask(id: number): Promise<void> {
  return request<void>(`/tasks/${id}`, { method: 'DELETE' }, true)
}