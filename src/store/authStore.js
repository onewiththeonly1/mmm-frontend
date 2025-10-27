// filepath: src/store/authStore.js
// Zustand store for managing authentication state globally
// Think of this as a global variable that any component can access

import { create } from 'zustand'
import { supabase } from '../lib/supabaseClient'

/**
 * AUTH STORE
 * 
 * This store manages:
 * - user: The current logged-in user object (null if not logged in)
 * - session: The authentication session (contains tokens)
 * - loading: Whether we're checking authentication status
 * - initialized: Whether we've checked auth status at least once
 */
const useAuthStore = create((set) => ({
  // STATE
  user: null,              // Current user object from Supabase
  session: null,           // Current session object (contains JWT token)
  loading: true,           // Are we checking auth status?
  initialized: false,      // Have we finished initial auth check?

  // ACTIONS (functions to modify state)
  
  /**
   * Initialize authentication
   * This checks if the user is already logged in (from a previous session)
   * Call this once when your app starts
   */
  initialize: async () => {
    try {
      // Get the current session from Supabase
      // This checks localStorage for saved session data
      const { data: { session }, error } = await supabase.auth.getSession()
      
      if (error) throw error

      // Update our store with the session and user
      set({
        session: session,
        user: session?.user ?? null,
        loading: false,
        initialized: true,
      })

      // Listen for auth changes (login, logout, token refresh)
      // This callback runs whenever auth state changes
      supabase.auth.onAuthStateChange((_event, session) => {
        set({
          session: session,
          user: session?.user ?? null,
          loading: false,
        })
      })
    } catch (error) {
      console.error('Error initializing auth:', error)
      set({ loading: false, initialized: true })
    }
  },

  /**
   * Sign up a new user
   * @param {string} email - User's email
   * @param {string} password - User's password
   * @param {string} displayName - User's display name (optional)
   * @returns {Object} { success: boolean, error: string|null }
   */
  signUp: async (email, password, displayName) => {
    try {
      // Call Supabase auth.signUp
      // This creates a new user and sends verification email
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          // Store additional user data in metadata
          data: {
            display_name: displayName || email.split('@')[0],
          },
        },
      })

      if (error) throw error

      // Note: User is NOT logged in yet - they need to verify email first
      return { success: true, error: null }
    } catch (error) {
      console.error('Sign up error:', error)
      return { success: false, error: error.message }
    }
  },

  /**
   * Sign in an existing user
   * @param {string} email - User's email
   * @param {string} password - User's password
   * @returns {Object} { success: boolean, error: string|null }
   */
  signIn: async (email, password) => {
    try {
      // Call Supabase auth.signInWithPassword
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) throw error

      // Store will automatically update via onAuthStateChange listener
      return { success: true, error: null }
    } catch (error) {
      console.error('Sign in error:', error)
      return { success: false, error: error.message }
    }
  },

  /**
   * Sign out the current user
   * IMPORTANT: Pauses audio before signing out (state preserved for resume)
   * @returns {Object} { success: boolean, error: string|null }
   */
  signOut: async () => {
    try {
      // Import playerStore dynamically to avoid circular dependency
      const { default: usePlayerStore } = await import('./playerStore')
      
      // Just pause the audio (don't clear state - it's already saved)
      const audioElement = usePlayerStore.getState().audioElement
      if (audioElement && !audioElement.paused) {
        audioElement.pause()
      }

      const { error } = await supabase.auth.signOut()
      if (error) throw error

      // Clear the store
      set({ user: null, session: null })
      return { success: true, error: null }
    } catch (error) {
      console.error('Sign out error:', error)
      return { success: false, error: error.message }
    }
  },

  /**
   * Send password reset email
   * @param {string} email - User's email
   * @returns {Object} { success: boolean, error: string|null }
   */
  resetPassword: async (email) => {
    try {
      // Send password reset email
      // User will receive an email with a reset link
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      })

      if (error) throw error

      return { success: true, error: null }
    } catch (error) {
      console.error('Reset password error:', error)
      return { success: false, error: error.message }
    }
  },

  /**
   * Update user password (after clicking reset link)
   * @param {string} newPassword - The new password
   * @returns {Object} { success: boolean, error: string|null }
   */
  updatePassword: async (newPassword) => {
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      })

      if (error) throw error

      return { success: true, error: null }
    } catch (error) {
      console.error('Update password error:', error)
      return { success: false, error: error.message }
    }
  },
}))

export default useAuthStore