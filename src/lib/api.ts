import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios"
import { useAuth } from "@/store/auth"

const baseURL = import.meta.env.VITE_API_BASE_URL ?? "/api"

export const api = axios.create({ baseURL })

/** Standard response envelope the backend wraps every response in. */
export interface ApiEnvelope<T = unknown> {
  success: boolean
  data: T
  error: {
    code: string
    message: string
    details?: { errors?: { field: string; message: string; type: string }[] } | null
  } | null
  meta?: { request_id?: string }
}

function isEnvelope(body: unknown): body is ApiEnvelope {
  return (
    typeof body === "object" &&
    body !== null &&
    "success" in body &&
    "data" in body &&
    "error" in body
  )
}

api.interceptors.request.use((config) => {
  const token = useAuth.getState().accessToken
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

let refreshing: Promise<string | null> | null = null

// Coalesce concurrent 401s onto a single in-flight refresh, and clear the slot
// exactly when the refresh settles (not before the retried request resolves).
function refreshOnce(): Promise<string | null> {
  if (!refreshing) {
    refreshing = refreshAccessToken().finally(() => {
      refreshing = null
    })
  }
  return refreshing
}

async function refreshAccessToken(): Promise<string | null> {
  const { accessToken, refreshToken } = useAuth.getState()
  if (!refreshToken) return null
  try {
    const res = await axios.post(`${baseURL}/auth/refresh`, { accessToken, refreshToken })
    // /auth/refresh is called via the bare axios instance (to skip these interceptors),
    // so unwrap the envelope manually here.
    const auth = isEnvelope(res.data) ? res.data.data : res.data
    useAuth.getState().setAuth(auth)
    return auth.accessToken as string
  } catch {
    useAuth.getState().clear()
    return null
  }
}

api.interceptors.response.use(
  (response) => {
    // Unwrap the standard envelope so call sites keep using `res.data` as the payload.
    if (isEnvelope(response.data)) {
      response.data = response.data.data
    }
    return response
  },
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean }
    if (error.response?.status === 401 && original && !original._retry) {
      original._retry = true
      const newToken = await refreshOnce()
      if (newToken) {
        original.headers.Authorization = `Bearer ${newToken}`
        return api(original)
      }
    }
    return Promise.reject(error)
  }
)

export function apiErrorMessage(error: unknown, fallback = "Something went wrong."): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { error?: { message?: string }; detail?: string; title?: string }
      | undefined
    // New envelope (error.message) first, then legacy ProblemDetails (detail/title).
    return data?.error?.message ?? data?.detail ?? data?.title ?? error.message ?? fallback
  }
  return fallback
}
