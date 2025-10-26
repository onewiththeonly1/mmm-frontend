// src/App.jsx
// Main application component with routing, global player, and keyboard shortcuts

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'

// Pages
import Home from './pages/Home'
import SignUp from './pages/SignUp'
import SignIn from './pages/SignIn'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import TestDatabase from './pages/TestDatabase'

// Components
import ProtectedRoute from './components/auth/ProtectedRoute'
import PlayerStrip from './components/player/PlayerStrip'
import AudioManager from './components/player/AudioManager'

// Hooks
import { useAuth } from './hooks/useAuth'
import usePlayerStore from './store/playerStore'

function App() {
  const { isAuthenticated } = useAuth()
  const loadPlayerState = usePlayerStore((state) => state.loadPlayerState)

  /**
   * Load saved player state when user logs in
   * This enables "Resume Playback" feature
   */
  useEffect(() => {
    if (isAuthenticated) {
      loadPlayerState()
    }
  }, [isAuthenticated, loadPlayerState])

  /**
   * Keyboard shortcuts for player control
   * Space = Play/Pause
   * Arrow Left = Previous song
   * Arrow Right = Next song
   */
  useEffect(() => {
    const handleKeyPress = (e) => {
      // Don't trigger if user is typing in an input field
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return
      }

      // Only work if user is authenticated
      if (!isAuthenticated) return

      const { togglePlayPause, playNext, playPrevious, currentSong } = usePlayerStore.getState()

      // Only work if a song is loaded
      if (!currentSong) return

      switch (e.code) {
        case 'Space':
          e.preventDefault() // Prevent page scroll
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
      {/* Global Audio Manager (invisible, manages <audio> element) */}
      <AudioManager />

      {/* Main content area with extra bottom padding for player */}
      <div className="pb-28">
        <Routes>
          {/* ========================================
              PROTECTED ROUTES (Require Authentication)
              ======================================== */}
          
          <Route 
            path="/" 
            element={
              <ProtectedRoute>
                <Home />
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

          {/* ========================================
              PUBLIC ROUTES (No authentication required)
              ======================================== */}
          
          <Route path="/auth/signup" element={<SignUp />} />
          <Route path="/auth/signin" element={<SignIn />} />
          <Route path="/auth/forgot-password" element={<ForgotPassword />} />
          <Route path="/auth/reset-password" element={<ResetPassword />} />

          {/* ========================================
              CATCH-ALL ROUTE (404 Handler)
              ======================================== */}
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>

      {/* Global Player Strip (fixed at bottom, visible on all pages when authenticated) */}
      {isAuthenticated && <PlayerStrip />}
    </BrowserRouter>
  )
}

export default App