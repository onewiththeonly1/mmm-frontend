// src/components/layout/MainLayout.jsx
// Main layout wrapper with consistent header and player strip

import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import SearchBar from '../ui/SearchBar'
import PlayerStrip from '../player/PlayerStrip'
import { FaHome } from 'react-icons/fa'

/**
 * MainLayout Component
 * 
 * Provides consistent layout for all authenticated pages:
 * - Fixed header with logo, search, home button, user menu
 * - Scrollable content area
 * - Fixed player strip at bottom
 */
function MainLayout({ children }) {
  const navigate = useNavigate()
  const { user, signOut } = useAuth()

  const handleLogout = async () => {
    const { success } = await signOut()
    if (success) {
      console.log('Logged out successfully')
    }
  }

  return (
    <div className="min-h-screen bg-dark flex flex-col">
      
      {/* FIXED HEADER */}
      <header className="bg-dark-elevated border-b border-gray-800 px-6 py-4 fixed top-0 left-0 right-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          {/* Logo */}
          <h1 className="text-2xl font-bold text-primary flex-shrink-0 cursor-pointer hover:text-green-400 transition-colors"
              onClick={() => navigate('/')}>
            🎵 Music App
          </h1>
          
          {/* Search Bar */}
          <div className="flex-1 max-w-xl">
            <SearchBar />
          </div>

          {/* Right side: Home button + User menu */}
          <div className="flex items-center gap-3 flex-shrink-0">
            
            {/* Home Button */}
            <button
              onClick={() => navigate('/')}
              className="p-2.5 rounded-full bg-dark hover:bg-gray-800 
                         text-gray-400 hover:text-white transition-all
                         flex items-center justify-center"
              aria-label="Go home"
              title="Home"
            >
              <FaHome size={20} />
            </button>

            {/* User Profile Circle */}
            <div className="relative group">
              <div className="w-10 h-10 rounded-full bg-primary text-dark 
                              flex items-center justify-center font-bold text-sm
                              cursor-pointer hover:bg-green-400 transition-colors">
                {user?.email?.charAt(0).toUpperCase()}
              </div>
              
              {/* Dropdown menu */}
              <div className="absolute right-0 top-full mt-2 w-48 
                              bg-dark-elevated rounded-lg border border-gray-800 
                              shadow-xl opacity-0 invisible group-hover:opacity-100 
                              group-hover:visible transition-all py-2">
                <div className="px-4 py-2 border-b border-gray-800">
                  <p className="text-xs text-gray-400">Signed in as</p>
                  <p className="text-sm text-white truncate">{user?.email}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full px-4 py-2 text-left text-sm text-red-400 
                             hover:bg-gray-800 transition-colors"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* SCROLLABLE CONTENT AREA */}
      <main className="flex-1 pt-20 pb-32 overflow-y-auto">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {children}
        </div>
      </main>

      {/* FIXED PLAYER STRIP */}
      <PlayerStrip />
      
    </div>
  )
}

export default MainLayout