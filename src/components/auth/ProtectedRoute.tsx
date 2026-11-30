import { Navigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuthStore } from '../../stores/authStore'

interface ProtectedRouteProps {
  children: React.ReactNode
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { session, loading, initialized } = useAuthStore()

  // If Supabase isn't configured, bypass auth entirely (local dev)
  if (!supabase) return <>{children}</>

  // Still loading auth state
  if (!initialized || loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  // Not authenticated
  if (!session) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}
