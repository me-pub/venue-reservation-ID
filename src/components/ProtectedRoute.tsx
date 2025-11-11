import { useEffect } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useAuth } from '../contexts/AuthContext'

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredRole?: 'admin' | 'staff' | 'user'
}

export function ProtectedRoute({ children, requiredRole = 'user' }: ProtectedRouteProps) {
  const navigate = useNavigate()
  const { user, isAuthenticated, isLoading } = useAuth()

  useEffect(() => {
    if (isLoading) return

    if (!isAuthenticated || !user) {
      navigate({ to: '/login', replace: true })
      return
    }

    // Check role-based access
    if (requiredRole === 'admin' && user.role !== 'admin') {
      navigate({ to: '/', replace: true })
      return
    }

    if (requiredRole === 'staff' && user.role !== 'staff' && user.role !== 'admin') {
      navigate({ to: '/', replace: true })
      return
    }
  }, [isAuthenticated, user, isLoading, requiredRole, navigate])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-gray-500">Memuat...</div>
      </div>
    )
  }

  if (!isAuthenticated || !user) {
    return null
  }

  // Check role permission
  if (requiredRole === 'admin' && user.role !== 'admin') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-red-600">Akses Ditolak: Peran admin diperlukan</div>
      </div>
    )
  }

  if (requiredRole === 'staff' && user.role !== 'staff' && user.role !== 'admin') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-red-600">Akses Ditolak: Peran staff diperlukan</div>
      </div>
    )
  }

  return <>{children}</>
}
