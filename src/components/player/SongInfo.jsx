// src/components/player/SongInfo.jsx
// Displays currently playing song information (album art, title, artist)

import usePlayerStore from '../../store/playerStore'

/**
 * SongInfo Component
 * 
 * Displays:
 * - Album art (small thumbnail)
 * - Song title
 * - Artist name
 */
function SongInfo() {
  const { currentSong } = usePlayerStore()

  // If no song is loaded, show placeholder
  if (!currentSong) {
    return (
      <div className="flex items-center gap-3 w-64">
        <div className="w-14 h-14 bg-gray-800 rounded flex items-center justify-center">
          <span className="text-2xl">🎵</span>
        </div>
        <div>
          <div className="text-sm text-gray-600">No song playing</div>
          <div className="text-xs text-gray-700">Select a song to start</div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-3 w-64">
      {/* ALBUM ART */}
      <div className="w-14 h-14 bg-gray-800 rounded overflow-hidden flex-shrink-0">
        {currentSong.album?.album_art_url ? (
          <img
            src={currentSong.album.album_art_url}
            alt={currentSong.album.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-2xl">
            🎵
          </div>
        )}
      </div>

      {/* SONG INFO */}
      <div className="flex-1 min-w-0">
        {/* Song title (truncate if too long) */}
        <div className="text-sm font-semibold text-white truncate">
          {currentSong.title}
        </div>
        
        {/* Artist name (truncate if too long) */}
        <div className="text-xs text-gray-400 truncate">
          {currentSong.artist?.name || 'Unknown Artist'}
        </div>
      </div>
    </div>
  )
}

export default SongInfo