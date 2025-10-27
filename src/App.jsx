// filepath: src/App.jsx

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import Home from './pages/Home'
import About from './pages/About'
import SignIn from './pages/SignIn'
import SignUp from './pages/SignUp'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import SearchResults from './pages/SearchResults'
import ArtistDetail from './pages/ArtistDetail'
import ProtectedRoute from './components/auth/ProtectedRoute'
import AudioManager from './components/player/AudioManager'
import Toast from './components/ui/Toast'
import usePlayerStore from './store/playerStore'
import { useEffect } from 'react'

function App() {
  const { loading: authLoading, isAuthenticated } = useAuth()
  const { loadPlayerState, toastMessage } = usePlayerStore()

  // Load saved player state on mount (only for authenticated users)
  useEffect(() => {
    if (isAuthenticated) {
      loadPlayerState()
    }
  }, [isAuthenticated, loadPlayerState])

  // Show loading spinner while checking auth
  if (authLoading) {
    return (
      <div className="min-h-screen bg-dark flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <Router>
      {/* Audio Manager: Hidden component that manages the HTML5 audio element */}
      <AudioManager />

      {/* Toast notifications */}
      {toastMessage && <Toast message={toastMessage} />}

      <Routes>
        {/* Public routes */}
        <Route 
          path="/auth/signin" 
          element={isAuthenticated ? <Navigate to="/" /> : <SignIn />} 
        />
        <Route 
          path="/auth/signup" 
          element={isAuthenticated ? <Navigate to="/" /> : <SignUp />} 
        />
        <Route path="/auth/forgot-password" element={<ForgotPassword />} />
        <Route path="/auth/reset-password" element={<ResetPassword />} />

        {/* Protected routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />
        <Route
          path="/about"
          element={
            <ProtectedRoute>
              <About />
            </ProtectedRoute>
          }
        />
        <Route
          path="/search"
          element={
            <ProtectedRoute>
              <SearchResults />
            </ProtectedRoute>
          }
        />
        <Route
          path="/artist/:id"
          element={
            <ProtectedRoute>
              <ArtistDetail />
            </ProtectedRoute>
          }
        />

        {/* Fallback: redirect to home or sign in */}
        <Route 
          path="*" 
          element={<Navigate to={isAuthenticated ? "/" : "/auth/signin"} />} 
        />
      </Routes>
    </Router>
  )
}

export default App