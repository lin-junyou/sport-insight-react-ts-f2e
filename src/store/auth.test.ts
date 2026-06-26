import { beforeEach, describe, expect, it } from "vitest"
import { useAuth } from "@/store/auth"
import type { AuthResponse } from "@/lib/types"

const authResponse: AuthResponse = {
  accessToken: "access",
  refreshToken: "refresh",
  expiresAt: new Date().toISOString(),
  user: {
    id: "1",
    email: "a@b.com",
    displayName: "Alice",
    roles: ["Reader"],
  },
}

describe("useAuth store", () => {
  beforeEach(() => useAuth.getState().clear())

  it("stores tokens and user on setAuth", () => {
    useAuth.getState().setAuth(authResponse)
    const state = useAuth.getState()
    expect(state.accessToken).toBe("access")
    expect(state.user?.displayName).toBe("Alice")
    expect(state.isAuthenticated()).toBe(true)
  })

  it("clear resets the session", () => {
    useAuth.getState().setAuth(authResponse)
    useAuth.getState().clear()
    expect(useAuth.getState().accessToken).toBeNull()
    expect(useAuth.getState().isAuthenticated()).toBe(false)
  })

  it("isStaff is true only for Admin/Editor roles", () => {
    useAuth.getState().setAuth(authResponse)
    expect(useAuth.getState().isStaff()).toBe(false)

    useAuth.getState().setAuth({
      ...authResponse,
      user: { ...authResponse.user, roles: ["Editor"] },
    })
    expect(useAuth.getState().isStaff()).toBe(true)
  })
})
