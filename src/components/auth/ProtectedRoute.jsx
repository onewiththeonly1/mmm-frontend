// src/components/auth/ProtectedRoute.jsx
// Wrapper component that protects routes from unauthenticated users
// If user is not logged in, redirect to sign in page

import { Navigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

/**
 * ProtectedRoute Component
 * 
 * Wraps around pages that require authentication
 * Usage: <ProtectedRoute><HomePage /></ProtectedRoute>
 * 
 * @param {React.ReactNode} children - The page/component to protect
 */
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()

  // LOADING STATE: Show while checking auth status
  // This prevents the "flash" of redirect before auth check completes
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    )
  }

  // NOT AUTHENTICATED: Redirect to sign in
  if (!user) {
    return <Navigate to="/auth/signin" replace />
  }

  // AUTHENTICATED: Show the protected content
  return children
}

export default ProtectedRoute