// src/App.jsx
// Main app with routing and global components

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'

// Pages
import Home from './pages/Home'
import SignUp from './pages/SignUp'
import SignIn from './pages/SignIn'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import SearchResults from './pages/SearchResults'
import TestDatabase from './pages/TestDatabase'
import ArtistDetail from './pages/ArtistDetail'

// Components
import ProtectedRoute from './components/auth/ProtectedRoute'
import AudioManager from './components/player/AudioManager'
import Toast from './components/ui/Toast'

// Hooks
import { useAuth } from './hooks/useAuth'
import usePlayerStore from './store/playerStore'

function App() {
  const { isAuthenticated } = useAuth()
  const loadPlayerState = usePlayerStore((state) => state.loadPlayerState)

  /**
   * Load saved player state when user logs in
   */
  useEffect(() => {
    if (isAuthenticated) {
      // Small delay to ensure audio element is ready
      setTimeout(() => {
        loadPlayerState()
      }, 500)
    }
  }, [isAuthenticated, loadPlayerState])

  /**
   * Keyboard shortcuts for player control
   */
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return
      }

      if (!isAuthenticated) return

      const { togglePlayPause, playNext, playPrevious, currentSong } = usePlayerStore.getState()
  if (!currentSong) return

  switch (e.code) {
    case 'Space':
      e.preventDefault()
      togglePlayPause()
      break
    case 'ArrowRight':
      e.preventDefault()
      playNext()
      break
    case 'ArrowLeft':
      e.preventDefault()
      playPrevious()
      break
    default:
      break
  }
}

window.addEventListener('keydown', handleKeyPress)

return () => {
  window.removeEventListener('keydown', handleKeyPress)
}
}, [isAuthenticated])
return (
<BrowserRouter>
{/* Global Audio Manager (invisible) */}
<AudioManager />
  {/* Toast Notifications */}
  <Toast />

  {/* Routes */}
  <Routes>
    {/* Protected Routes */}
    <Route 
      path="/" 
      element={
        <ProtectedRoute>
          <Home />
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
      path="/artist/:artistId" 
      element={
        <ProtectedRoute>
          <ArtistDetail />
        </ProtectedRoute>
      } 
    />

    <Route 
      path="/test-database" 
      element={
        <ProtectedRoute>
          <TestDatabase />
        </ProtectedRoute>
      } 
    />

    {/* Public Routes */}
    <Route path="/auth/signup" element={<SignUp />} />
    <Route path="/auth/signin" element={<SignIn />} />
    <Route path="/auth/forgot-password" element={<ForgotPassword />} />
    <Route path="/auth/reset-password" element={<ResetPassword />} />

    {/* 404 Catch-all */}
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
</BrowserRouter>
)
}
export default App