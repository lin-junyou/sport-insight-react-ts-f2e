import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios"
import { useAuth } from "@/store/auth"

const baseURL = import.meta.env.VITE_API_BASE_URL ?? "/api"

export const api = axios.create({ baseURL })

api.interceptors.request.use((config) => {
  const token = useAuth.getState().accessToken
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

let refreshing: Promise<string | null> | null = null

async function refreshAccessToken(): Promise<string | null> {
  const { accessToken, refreshToken } = useAuth.getState()
  if (!refreshToken) return null
  try {
    const res = await axios.post(`${baseURL}/auth/refresh`, { accessToken, refreshToken })
    useAuth.getState().setAuth(res.data)
    return res.data.accessToken as string
  } catch {
    useAuth.getState().clear()
    return null
  }
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean }
    if (error.response?.status === 401 && original && !original._retry) {
      original._retry = true
      refreshing = refreshing ?? refreshAccessToken()
      const newToken = await refreshing
      refreshing = null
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
    const data = error.response?.data as { detail?: string; title?: string } | undefined
    return data?.detail ?? data?.title ?? error.message ?? fallback
  }
  return fallback
}
