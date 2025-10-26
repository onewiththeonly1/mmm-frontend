// src/hooks/useAuth.js
// Custom hook that provides easy access to auth state and functions
// Usage: const { user, signIn, signOut } = useAuth()

import { useEffect } from 'react'
import useAuthStore from '../store/authStore'

/**
 * useAuth Hook
 * 
 * Provides authentication state and methods to any component
 * Automatically initializes auth when first used
 * 
 * @returns {Object} Auth state and methods
 */
export function useAuth() {
  // Get everything from the auth store
  const store = useAuthStore()

  // Initialize auth on first render (if not already initialized)
  useEffect(() => {
    if (!store.initialized) {
      store.initialize()
    }
  }, [store.initialized, store.initialize])

  // Return all auth state and methods
  return {
    // State
    user: store.user,                   // Current user object (null if logged out)
    session: store.session,             // Current session object
    loading: store.loading,             // Is auth state being checked?
    isAuthenticated: !!store.user,      // Boolean: is user logged in?
    
    // Methods
    signUp: store.signUp,               // Sign up function
    signIn: store.signIn,               // Sign in function
    signOut: store.signOut,             // Sign out function
    resetPassword: store.resetPassword, // Send reset email
    updatePassword: store.updatePassword, // Update password
  }
}