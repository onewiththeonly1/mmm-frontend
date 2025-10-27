// filepath: src/pages/SignIn.jsx
// Sign in page for existing users

import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import AuthAudioManager from '../components/auth/AuthAudioManager'
import { supabase } from '../lib/supabaseClient'

function SignIn() {
  const navigate = useNavigate()
  const { signIn } = useAuth()

  // Form state
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })

  // UI state
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [backgroundGifUrl, setBackgroundGifUrl] = useState(null)

  // Load background GIF from Supabase
useEffect(() => {
  const loadBackgroundGif = async () => {
    try {
      // Use public URL instead of signed URL
      const { data: urlData } = supabase
        .storage
        .from('app-assets')
        .getPublicUrl('auth-background.gif')

      if (urlData?.publicUrl) {
        console.log('Background GIF loaded:', urlData.publicUrl)
        setBackgroundGifUrl(urlData.publicUrl)
      } else {
        console.log('Failed to get public URL for background GIF')
      }
    } catch (error) {
      console.error('Error loading background GIF:', error)
      console.log('Using fallback background color')
    }
  }

  loadBackgroundGif()
}, [])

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

    // Call sign in function
    const { success, error } = await signIn(formData.email, formData.password)

    if (success) {
      // Redirect to home page
      navigate('/')
    } else {
      // Show error message
      // Common errors: "Invalid login credentials", "Email not confirmed"
      if (error.includes('Email not confirmed')) {
        setError('Please verify your email before signing in. Check your inbox for the verification link.')
      } else if (error.includes('Invalid')) {
        setError('Invalid email or password. Please try again.')
      } else {
        setError(error)
      }
    }

    setLoading(false)
  }

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4 relative"
      style={{
        backgroundColor: '#0a0a0a',
        ...(backgroundGifUrl && {
          backgroundImage: `url(${backgroundGifUrl})`,
          backgroundSize: '200px 200px',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        })
      }}
    >
      {/* Auth background music */}
      <AuthAudioManager />

      {/* Overlay to make content readable over GIF */}
      {backgroundGifUrl && (
        <div className="absolute inset-0 bg-dark bg-opacity-80" />
      )}

      <div className="max-w-md w-full relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-primary mb-1">MMM</h1>
          <p className="text-sm text-gray-400 italic mb-4">Maharaj Ji's Magical Music</p>
          <p className="text-white font-semibold">Welcome back!</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-dark-elevated rounded-xl p-8 space-y-6">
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
            placeholder="Your password"
            value={formData.password}
            onChange={handleChange}
            required
          />

          {/* Forgot Password Link */}
          <div className="text-right">
            <Link 
              to="/auth/forgot-password" 
              className="text-sm text-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-500 bg-opacity-10 border border-red-500 text-red-500 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Submit Button */}
          <Button type="submit" loading={loading}>
            {loading ? 'Signing In...' : 'Sign In'}
          </Button>

          {/* Sign Up Link */}
          <p className="text-center text-gray-400 text-sm">
            Don't have an account?{' '}
            <Link to="/auth/signup" className="text-primary hover:underline">
              Sign Up
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}

export default SignIn