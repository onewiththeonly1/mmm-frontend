// src/pages/SignUp.jsx
// Sign up page for creating new user accounts

import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'

function SignUp() {
  const navigate = useNavigate()
  const { signUp } = useAuth()

  // Form state
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    displayName: '',
  })

  // UI state
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  /**
   * Handle input changes
   * Updates formData state when user types
   */
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
    // Clear error when user starts typing
    setError(null)
  }

  /**
   * Handle form submission
   * Validates inputs and calls signUp function
   */
  const handleSubmit = async (e) => {
    e.preventDefault() // Prevent page reload
    setError(null)
    setLoading(true)

    // CLIENT-SIDE VALIDATION
    
    // Check if passwords match
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      setLoading(false)
      return
    }

    // Check password length (Supabase requires minimum 6 characters)
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters')
      setLoading(false)
      return
    }

    // Check email format (basic validation)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address')
      setLoading(false)
      return
    }

    // CALL SIGN UP FUNCTION
    const { success, error } = await signUp(
      formData.email,
      formData.password,
      formData.displayName
    )

    if (success) {
      // Show success message
      setSuccess(true)
      // Note: User is NOT logged in yet - they need to verify email
    } else {
      // Show error message
      setError(error)
    }

    setLoading(false)
  }

  // SUCCESS STATE: Show after successful sign up
  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark p-4">
        <div className="max-w-md w-full bg-dark-elevated rounded-xl p-8 text-center">
          <div className="mb-6">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-dark" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Check Your Email!</h2>
            <p className="text-gray-400">
              We've sent a verification link to <span className="text-primary">{formData.email}</span>
            </p>
          </div>
          
          <div className="space-y-3 text-sm text-gray-400 mb-6">
            <p>1. Check your email inbox</p>
            <p>2. Click the verification link</p>
            <p>3. Return here to sign in</p>
          </div>

          <Button onClick={() => navigate('/auth/signin')}>
            Go to Sign In
          </Button>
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
          <p className="text-gray-400">Create your account</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-dark-elevated rounded-xl p-8 space-y-6">
          {/* Display Name */}
          <Input
            label="Display Name"
            type="text"
            name="displayName"
            placeholder="How should we call you?"
            value={formData.displayName}
            onChange={handleChange}
          />

          {/* Email */}
          <Input
            label="Email"
            type="email"
            name="email"
            placeholder="your@email.com"
            value={formData.email}
            onChange={handleChange}
            required
          />

          {/* Password */}
          <Input
            label="Password"
            type="password"
            name="password"
            placeholder="At least 6 characters"
            value={formData.password}
            onChange={handleChange}
            required
          />

          {/* Confirm Password */}
          <Input
            label="Confirm Password"
            type="password"
            name="confirmPassword"
            placeholder="Re-enter your password"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
          />

          {/* Error Message */}
          {error && (
            <div className="bg-red-500 bg-opacity-10 border border-red-500 text-red-500 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {/* Submit Button */}
          <Button type="submit" loading={loading}>
            {loading ? 'Creating Account...' : 'Sign Up'}
          </Button>

          {/* Sign In Link */}
          <p className="text-center text-gray-400 text-sm">
            Already have an account?{' '}
            <Link to="/auth/signin" className="text-primary hover:underline">
              Sign In
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}

export default SignUp