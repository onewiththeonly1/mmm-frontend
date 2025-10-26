// src/pages/ResetPassword.jsx
// Page where users set a new password after clicking the reset link
// Now with a beautiful success page instead of alert()

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'

function ResetPassword() {
  const { updatePassword } = useAuth()

  // Form state
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: '',
  })

  // UI state
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false) // Track success state

  /**
   * Handle input changes
   */
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
    setError(null)
  }

  /**
   * Handle form submission
   */
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    // CLIENT-SIDE VALIDATION

    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      setLoading(false)
      return
    }

    // Validate password length
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters')
      setLoading(false)
      return
    }

    // Call update password function
    const { success, error } = await updatePassword(formData.password)

    if (success) {
      // Show success page instead of alert
      setSuccess(true)
    } else {
      setError(error)
    }

    setLoading(false)
  }

  // SUCCESS STATE: Show beautiful success page
  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark p-4">
        <div className="max-w-md w-full bg-dark-elevated rounded-xl p-8 text-center">
          {/* Success Icon */}
          <div className="mb-6">
            <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
              <svg 
                className="w-10 h-10 text-dark" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={3} 
                  d="M5 13l4 4L19 7" 
                />
              </svg>
            </div>
            
            <h2 className="text-3xl font-bold text-white mb-2">
              Password Updated!
            </h2>
            
            <p className="text-gray-400">
              Your password has been successfully changed.
            </p>
          </div>

          {/* Info */}
          <div className="bg-green-500 bg-opacity-10 border border-green-500 rounded-lg p-4 mb-6">
            <p className="text-green-500 text-sm">
              You can now sign in with your new password.
            </p>
          </div>

          {/* Sign In Button */}
          <Link to="/auth/signin">
            <Button>
              Sign In Now
            </Button>
          </Link>

          {/* Additional Help */}
          <p className="text-gray-500 text-xs mt-4">
            Make sure to remember your new password!
          </p>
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
          <p className="text-gray-400">Set your new password</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-dark-elevated rounded-xl p-8 space-y-6">
          
          <p className="text-gray-300 text-sm">
            Choose a strong password that you haven't used elsewhere.
          </p>

          {/* New Password */}
          <Input
            label="New Password"
            type="password"
            name="password"
            placeholder="At least 6 characters"
            value={formData.password}
            onChange={handleChange}
            required
          />

          {/* Confirm New Password */}
          <Input
            label="Confirm New Password"
            type="password"
            name="confirmPassword"
            placeholder="Re-enter your password"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
          />

          {/* Password Strength Indicator (Visual feedback) */}
          {formData.password.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs">
                <div className={`flex-1 h-1 rounded ${
                  formData.password.length >= 6 ? 'bg-green-500' : 'bg-red-500'
                }`} />
                <span className={
                  formData.password.length >= 6 ? 'text-green-500' : 'text-red-500'
                }>
                  {formData.password.length >= 6 ? 'Strong' : 'Too short'}
                </span>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-red-500 bg-opacity-10 border border-red-500 text-red-500 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Submit Button */}
          <Button type="submit" loading={loading}>
            {loading ? 'Updating Password...' : 'Update Password'}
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

export default ResetPassword