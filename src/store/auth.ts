import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { AuthResponse, UserDto } from "@/lib/types"

interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  user: UserDto | null
  setAuth: (auth: AuthResponse) => void
  setUser: (user: UserDto) => void
  clear: () => void
  isAuthenticated: () => boolean
  isStaff: () => boolean
}

export const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      setAuth: (auth) =>
        set({ accessToken: auth.accessToken, refreshToken: auth.refreshToken, user: auth.user }),
      setUser: (user) => set({ user }),
      clear: () => set({ accessToken: null, refreshToken: null, user: null }),
      isAuthenticated: () => !!get().accessToken,
      isStaff: () => {
        const roles = get().user?.roles ?? []
        return roles.includes("Admin") || roles.includes("Editor")
      },
    }),
    { name: "sport-insight-auth" }
  )
)
