// filepath: src/pages/SignUp.jsx

import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import AuthAudioManager from '../components/auth/AuthAudioManager'
import { supabase } from '../lib/supabaseClient'

function SignUp() {
  const navigate = useNavigate()
  const { signUp } = useAuth()

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    displayName: '',
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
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

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
    setError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      setLoading(false)
      return
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters')
      setLoading(false)
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address')
      setLoading(false)
      return
    }

    const { success, error } = await signUp(
      formData.email,
      formData.password,
      formData.displayName
    )

    if (success) {
      setSuccess(true)
    } else {
      setError(error)
    }

    setLoading(false)
  }

  if (success) {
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

        <div className="max-w-md w-full bg-dark-elevated rounded-xl p-8 text-center relative z-10">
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
          <p className="text-white font-semibold">Create your account</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-dark-elevated rounded-xl p-8 space-y-6">
          <Input
            label="Display Name"
            type="text"
            name="displayName"
            placeholder="How should we call you?"
            value={formData.displayName}
            onChange={handleChange}
          />

          <Input
            label="Email"
            type="email"
            name="email"
            placeholder="your@email.com"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <Input
            label="Password"
            type="password"
            name="password"
            placeholder="At least 6 characters"
            value={formData.password}
            onChange={handleChange}
            required
          />

          <Input
            label="Confirm Password"
            type="password"
            name="confirmPassword"
            placeholder="Re-enter your password"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
          />

          {error && (
            <div className="bg-red-500 bg-opacity-10 border border-red-500 text-red-500 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <Button type="submit" loading={loading}>
            {loading ? 'Creating Account...' : 'Sign Up'}
          </Button>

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