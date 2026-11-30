import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

function AdminRoute() {
  const { isAuthenticated, user, loading } = useAuth()

  if (loading || (isAuthenticated && !user)) {
    return (
      <div className="admin-state">
        <div className="admin-spinner" />
        <p>Verifying admin access...</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (user?.role !== 'ADMIN') {
    return <Navigate to="/products" replace />
  }

  return <Outlet />
}

export default AdminRoute