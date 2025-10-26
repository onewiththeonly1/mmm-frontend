// src/pages/Home.jsx
// Main home page with tab-based navigation (Songs & Albums)

import { useAuth } from '../hooks/useAuth'
import Tabs from '../components/ui/Tabs'
import SongsTab from '../components/songs/SongsTab'
import AlbumsTab from '../components/albums/AlbumsTab'

function Home() {
  const { user, signOut } = useAuth()

  /**
   * Handle logout
   */
  const handleLogout = async () => {
    const { success } = await signOut()
    if (success) {
      console.log('Logged out successfully')
    }
  }

  /**
   * Define tabs configuration
   * Each tab has: id, label, and content (the component to render)
   */
  const tabs = [
    {
      id: 'songs',
      label: 'Songs',
      content: <SongsTab />
    },
    {
      id: 'albums',
      label: 'Albums',
      content: <AlbumsTab />
    }
  ]

  return (
    <div className="min-h-screen bg-dark">
      {/* HEADER */}
      <header className="bg-dark-elevated border-b border-gray-800 px-6 py-4 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo */}
          <h1 className="text-2xl font-bold text-primary">🎵 Music App</h1>
          
          {/* Search Bar Placeholder */}
          <div className="flex-1 max-w-xl mx-8">
            <div className="relative">
              <input
                type="text"
                placeholder="Search songs, albums, artists, lyrics..."
                className="w-full px-4 py-2 pl-10 bg-dark rounded-full 
                           text-white placeholder-gray-500
                           border border-gray-800 focus:border-primary
                           focus:outline-none transition-colors"
                disabled
              />
              <svg 
                className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500"
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" 
                />
              </svg>
            </div>
            <p className="text-xs text-gray-600 mt-1 text-center">
              Search coming in Phase 5
            </p>
          </div>

          {/* User Info & Logout */}
          <div className="flex items-center gap-4">
            {/* User Profile Circle */}
            <div className="relative group">
              <div className="w-10 h-10 rounded-full bg-primary text-dark 
                              flex items-center justify-center font-bold text-sm
                              cursor-pointer hover:bg-green-400 transition-colors">
                {user?.email?.charAt(0).toUpperCase()}
              </div>
              
              {/* Dropdown menu on hover */}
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

      {/* MAIN CONTENT */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-primary/20 to-transparent 
                        rounded-xl p-6 mb-8 border border-primary/30">
          <h2 className="text-2xl font-bold text-white mb-2">
            Welcome back, {user?.email?.split('@')[0]}! 👋
          </h2>
          <p className="text-gray-400">
            Browse your music library below. Use the tabs to switch between songs and albums.
          </p>
        </div>

        {/* TAB NAVIGATION */}
        <Tabs tabs={tabs} defaultTab="songs" />
      </main>
    </div>
  )
}

export default Home