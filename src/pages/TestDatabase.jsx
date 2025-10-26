// src/pages/TestDatabase.jsx
// This component tests our Supabase connection by fetching songs from the database
// It displays all songs with their artist and album information

import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

function TestDatabase() {
  // STATE MANAGEMENT
  // songs: Array to store fetched songs from database
  const [songs, setSongs] = useState([])
  
  // loading: Boolean to track if data is being fetched
  const [loading, setLoading] = useState(true)
  
  // error: String to store any error messages
  const [error, setError] = useState(null)

  // EFFECT: Runs once when component mounts
  // This is where we fetch data from Supabase
  useEffect(() => {
    // Define an async function to fetch songs
    async function fetchSongs() {
      try {
        console.log('Fetching songs from Supabase...')
        
        // Query the 'songs' table
        // .select() specifies what data to fetch
        // The asterisk (*) means "all columns from songs table"
        // The nested syntax performs a JOIN with related tables:
        //   - artist:artists(name) joins to artists table, gets name column
        //   - album:albums(title, album_art_url) joins to albums table, gets title and album_art_url
        const { data, error } = await supabase
          .from('songs')
          .select(`
            *,
            artist:artists(name),
            album:albums(title, album_art_url)
          `)
        
        // Log the response for debugging
        console.log('Supabase response:', { data, error })
        
        // If Supabase returns an error object, throw it
        if (error) throw error
        
        // Store the fetched songs in state
        // This triggers a re-render with the data
        setSongs(data || [])
      } catch (err) {
        // If anything goes wrong, log it and store the error message
        console.error('Error fetching songs:', err)
        setError(err.message)
      } finally {
        // Whether success or failure, we're done loading
        setLoading(false)
      }
    }

    // Call the function to start fetching
    fetchSongs()
  }, []) // Empty dependency array = run once on mount

  // LOADING STATE: Show while fetching data from Supabase
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark">
        <div className="text-center">
          {/* Spinning loader animation */}
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-primary mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white">Loading songs...</h1>
          <p className="text-gray-400 mt-2">Fetching data from Supabase</p>
        </div>
      </div>
    )
  }

  // ERROR STATE: Show if something went wrong
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark p-4">
        <div className="max-w-md w-full bg-dark-elevated rounded-xl p-8">
          <h1 className="text-2xl font-bold mb-4 text-red-500">❌ Error!</h1>
          <p className="text-red-400 mb-4">{error}</p>
          
          {/* Troubleshooting tips */}
          <div className="bg-yellow-500 bg-opacity-10 border border-yellow-500 rounded-lg p-4 text-sm">
            <p className="text-yellow-500 font-semibold mb-2">Troubleshooting:</p>
            <ul className="text-gray-300 space-y-1 list-disc list-inside">
              <li>Check your .env file has correct Supabase credentials</li>
              <li>Verify RLS policies allow reading songs table</li>
              <li>Make sure you ran the test data SQL script</li>
              <li>Check browser console for more details</li>
            </ul>
          </div>

          {/* Retry button */}
          <button
            onClick={() => window.location.reload()}
            className="mt-4 w-full px-4 py-2 bg-primary text-dark font-semibold rounded-lg hover:bg-green-400 transition"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  // SUCCESS STATE: Display the songs
  return (
    <div className="min-h-screen bg-dark p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-primary mb-2">
            🎵 Database Connection Test
          </h1>
          <p className="text-gray-400">
            Successfully connected to Supabase! Found {songs.length} song{songs.length !== 1 ? 's' : ''}.
          </p>
        </div>

        {/* Songs List */}
        {songs.length > 0 ? (
          <div className="space-y-4">
            {songs.map((song) => (
              <div 
                key={song.id} 
                className="bg-dark-elevated p-6 rounded-xl hover:bg-opacity-80 transition-all duration-200 border border-gray-800 hover:border-primary"
              >
                {/* Song Title */}
                <h3 className="text-xl font-bold text-white mb-2">
                  {song.title}
                </h3>
                
                {/* Artist and Album */}
                <div className="flex items-center gap-2 text-gray-400 mb-3">
                  <span>🎤 {song.artist?.name || 'Unknown Artist'}</span>
                  <span>•</span>
                  <span>💿 {song.album?.title || 'Unknown Album'}</span>
                </div>
                
                {/* Metadata */}
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <span>
                    ⏱️ Duration: {Math.floor(song.duration / 60)}:{String(song.duration % 60).padStart(2, '0')}
                  </span>
                  {song.track_number && (
                    <span>📀 Track #{song.track_number}</span>
                  )}
                  {song.language && (
                    <span>🌐 {song.language}</span>
                  )}
                </div>

                {/* Lyrics Preview (if available) */}
                {song.lyrics && (
                  <div className="mt-3 pt-3 border-t border-gray-700">
                    <p className="text-xs text-gray-500 font-semibold mb-1">LYRICS PREVIEW:</p>
                    <p className="text-sm text-gray-400 italic line-clamp-2">
                      {song.lyrics.substring(0, 100)}...
                    </p>
                  </div>
                )}

                {/* Technical Info (for debugging) */}
                <details className="mt-3">
                  <summary className="text-xs text-gray-600 cursor-pointer hover:text-primary">
                    Show Technical Details
                  </summary>
                  <pre className="mt-2 text-xs text-gray-500 bg-dark p-2 rounded overflow-x-auto">
                    {JSON.stringify(song, null, 2)}
                  </pre>
                </details>
              </div>
            ))}
          </div>
        ) : (
          /* No songs found message */
          <div className="bg-dark-elevated rounded-xl p-8 text-center">
            <div className="text-6xl mb-4">🎵</div>
            <h2 className="text-2xl font-bold text-white mb-2">No Songs Found</h2>
            <p className="text-gray-400 mb-6">
              The database query returned no results.
            </p>
            
            {/* Help box */}
            <div className="max-w-md mx-auto bg-yellow-500 bg-opacity-10 border border-yellow-500 rounded-lg p-4 text-left">
              <p className="text-yellow-500 font-semibold mb-2">Did you run the test data SQL script?</p>
              <ol className="text-gray-300 text-sm space-y-1 list-decimal list-inside">
                <li>Go to Supabase Dashboard</li>
                <li>Click "SQL Editor"</li>
                <li>Run the INSERT statements from Phase 1, Step 7</li>
                <li>Refresh this page</li>
              </ol>
            </div>
          </div>
        )}

        {/* Success indicator */}
        {songs.length > 0 && (
          <div className="mt-8 bg-green-500 bg-opacity-10 border border-green-500 rounded-lg p-4 text-center">
            <p className="text-green-500 font-semibold">
              ✅ Database connection is working perfectly!
            </p>
            <p className="text-gray-400 text-sm mt-1">
              You can now proceed to Phase 2 (Authentication)
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default TestDatabase