import { Navigate, Outlet, useLocation } from "react-router-dom"
import { useAuth } from "@/store/auth"

export function ProtectedRoute({ requireStaff = false }: { requireStaff?: boolean }) {
  const location = useLocation()
  const accessToken = useAuth((s) => s.accessToken)
  const user = useAuth((s) => s.user)

  if (!accessToken) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  const isStaff = (user?.roles ?? []).some((r) => r === "Admin" || r === "Editor")
  if (requireStaff && !isStaff) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
