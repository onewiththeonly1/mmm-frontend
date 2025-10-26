// src/pages/Home.jsx
// Main home page with player testing functionality

import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { supabase } from '../lib/supabaseClient'
import usePlayerStore from '../store/playerStore'
import { FaPlay, FaPause } from 'react-icons/fa'

function Home() {
  const { user, signOut } = useAuth()
  const [songs, setSongs] = useState([])
  const [loading, setLoading] = useState(true)
  
  // Get player state and functions
  const { playSong, currentSong, isPlaying } = usePlayerStore()

  /**
   * Fetch all songs on component mount
   */
  useEffect(() => {
    async function fetchSongs() {
      try {
        const { data, error } = await supabase
          .from('songs')
          .select(`
            *,
            artist:artists(name),
            album:albums(title, album_art_url)
          `)
          .order('title')

        if (error) throw error
        setSongs(data || [])
      } catch (error) {
        console.error('Error fetching songs:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchSongs()
  }, [])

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
   * Handle play button click
   * If song is already playing, toggle play/pause
   * Otherwise, play the song
   */
  const handlePlaySong = (song) => {
    if (currentSong?.id === song.id) {
      // Same song, toggle play/pause
      usePlayerStore.getState().togglePlayPause()
    } else {
      // Different song, play it with the full songs list as queue
      playSong(song, songs, songs.findIndex(s => s.id === song.id))
    }
  }

  return (
    <div className="min-h-screen bg-dark">
      {/* Header */}
      <header className="bg-dark-elevated border-b border-gray-800 px-6 py-4 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold text-primary">🎵 Music App</h1>
          
          <div className="flex items-center gap-4">
            <span className="text-gray-400 text-sm">
              Welcome, <span className="text-white">{user?.email}</span>
            </span>
            
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition text-sm"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        
        {/* Welcome Section */}
        <div className="bg-dark-elevated rounded-xl p-8 mb-8">
          <h2 className="text-3xl font-bold text-white mb-2">
            🎉 Welcome to Your Music Library!
          </h2>
          <p className="text-gray-400">
            Click any song below to start playing. The player will appear at the bottom.
          </p>
        </div>

        {/* Songs List */}
        <div className="bg-dark-elevated rounded-xl p-6">
          <h3 className="text-xl font-bold text-white mb-4">All Songs</h3>
          
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
              <p className="text-gray-400">Loading songs...</p>
            </div>
          ) : songs.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-400">No songs found. Add some songs to get started!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {songs.map((song) => {
                const isCurrentSong = currentSong?.id === song.id
                const isCurrentlyPlaying = isCurrentSong && isPlaying

                return (
                  <div
                    key={song.id}
                    className={`
                      flex items-center gap-4 p-4 rounded-lg 
                      hover:bg-dark transition-colors group
                      ${isCurrentSong ? 'bg-dark border border-primary' : ''}
                    `}
                  >
                    {/* Album Art */}
                    <div className="w-12 h-12 bg-gray-800 rounded overflow-hidden flex-shrink-0">
                      {song.album?.album_art_url ? (
                        <img
                          src={song.album.album_art_url}
                          alt={song.album.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xl">
                          🎵
                        </div>
                      )}
                    </div>

                    {/* Song Info */}
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-white truncate">
                        {song.title}
                      </div>
                      <div className="text-sm text-gray-400 truncate">
                        {song.artist?.name} • {song.album?.title}
                      </div>
                    </div>

                    {/* Duration */}
                    <div className="text-sm text-gray-500 hidden sm:block">
                      {Math.floor(song.duration / 60)}:{String(song.duration % 60).padStart(2, '0')}
                    </div>

                    {/* Play Button */}
                    <button
                      onClick={() => handlePlaySong(song)}
                      className={`
                        w-10 h-10 rounded-full flex items-center justify-center
                        transition-all duration-200
                        ${isCurrentlyPlaying 
                          ? 'bg-primary text-dark' 
                          : 'bg-gray-800 text-white hover:bg-primary hover:text-dark'
                        }
                        group-hover:scale-110
                      `}
                      aria-label={isCurrentlyPlaying ? 'Pause' : 'Play'}
                    >
                      {isCurrentlyPlaying ? (
                        <FaPause size={14} />
                      ) : (
                        <FaPlay size={14} className="ml-0.5" />
                      )}
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Info Box */}
        <div className="mt-8 bg-green-500 bg-opacity-10 border border-green-500 rounded-lg p-4">
          <p className="text-green-500 text-sm">
            ✅ <strong>Phase 3 Complete!</strong> The player is now fully functional. Try playing songs, seeking, adjusting volume, and refreshing the page to test "Resume Playback".
          </p>
        </div>

      </main>
    </div>
  )
}

export default Home