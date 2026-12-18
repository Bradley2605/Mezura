import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'

export default function ProtectedRoute() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="full-loader">
        <span className="spinner" aria-hidden="true" />
        Chargement…
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/connexion" replace />
  }

  return <Outlet />
}
