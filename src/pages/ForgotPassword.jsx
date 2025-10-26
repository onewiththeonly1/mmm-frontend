// src/pages/ForgotPassword.jsx
// Page for requesting password reset email

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'

function ForgotPassword() {
  const { resetPassword } = useAuth()

  // Form state
  const [email, setEmail] = useState('')

  // UI state
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  /**
   * Handle form submission
   */
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address')
      setLoading(false)
      return
    }

    // Call reset password function
    const { success, error } = await resetPassword(email)

    if (success) {
      setSuccess(true)
    } else {
      setError(error)
    }

    setLoading(false)
  }

  // SUCCESS STATE
  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark p-4">
        <div className="max-w-md w-full bg-dark-elevated rounded-xl p-8 text-center">
          <div className="mb-6">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-dark" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Check Your Email!</h2>
            <p className="text-gray-400">
              We've sent a password reset link to <span className="text-primary">{email}</span>
            </p>
          </div>
          
          <p className="text-sm text-gray-400 mb-6">
            Click the link in the email to reset your password. The link will expire in 1 hour.
          </p>

          <Link to="/auth/signin">
            <Button>Back to Sign In</Button>
          </Link>
        </div>
      </div>
      )
  }

  // MAIN FORM
  return (
    <div className="min-h-screen flex items-center justify-center bg-dark p-4">
      <div className="max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-primary mb-2">🎵 Music App</h1>
          <p className="text-gray-400">Reset your password</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-dark-elevated rounded-xl p-8 space-y-6">
          <p className="text-gray-300 text-sm">
            Enter your email address and we'll send you a link to reset your password.
          </p>

          {/* Email */}
          <Input
            label="Email"
            type="email"
            name="email"
            placeholder="your@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          {/* Error Message */}
          {error && (
            <div className="bg-red-500 bg-opacity-10 border border-red-500 text-red-500 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Submit Button */}
          <Button type="submit" loading={loading}>
            {loading ? 'Sending...' : 'Send Reset Link'}
          </Button>

          {/* Back to Sign In Link */}
          <p className="text-center text-gray-400 text-sm">
            Remember your password?{' '}
            <Link to="/auth/signin" className="text-primary hover:underline">
              Sign In
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}

export default ForgotPassword