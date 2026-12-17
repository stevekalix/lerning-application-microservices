import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth, useUser } from '../context/AuthContext'

export function ProtectedRoute() {
  const user = useAuth()
  const { pathname, search } = useLocation()
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: pathname + search }} />
}

export function AdminRoute() {
  return useUser().role === 'ADMIN' ? <Outlet /> : <Navigate to="/dashboard" replace />
}
