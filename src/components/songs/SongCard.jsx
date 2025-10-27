// src/components/songs/SongCard.jsx
// Updated to pass queue context to player store

import { FaPlay, FaPause, FaEllipsisV } from 'react-icons/fa'
import usePlayerStore from '../../store/playerStore'
import FavoriteButton from '../ui/FavoriteButton'
import { formatTime } from '../../lib/formatTime'

function SongCard({ song, queue = null, queueIndex = 0, showAlbum = true }) {
  const { currentSong, isPlaying, playSong, togglePlayPause } = usePlayerStore()

  const isCurrentSong = currentSong?.id === song.id
  const isCurrentlyPlaying = isCurrentSong && isPlaying

  const handleCardClick = () => {
    if (isCurrentSong) {
      togglePlayPause()
    } else {
      // Pass 'songs-tab' context when playing from song list
      playSong(song, queue, queueIndex, 'songs-tab', null)
    }
  }

  return (
    <div
      onClick={handleCardClick}
      className={`
        flex items-center gap-3 p-3 rounded-lg 
        hover:bg-dark transition-all duration-200 group
        cursor-pointer
        ${isCurrentSong ? 'bg-dark border border-primary' : ''}
      `}
    >
      <div className="w-12 h-12 bg-gray-800 rounded overflow-hidden flex-shrink-0 relative">
        {song.album?.album_art_url ? (
          <img
            src={song.album?.album_art_url}
            alt={song.album.title}
            className="w-full h-full object-cover"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xl">
            🎵
          </div>
        )}

        <div className="absolute inset-0 bg-black bg-opacity-60 
                        flex items-center justify-center
                        opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="w-6 h-6 rounded-full bg-primary text-dark 
                       flex items-center justify-center">
            {isCurrentlyPlaying ? (
              <FaPause size={10} />
            ) : (
              <FaPlay size={10} className="ml-0.5" />
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <div className={`
          text-sm font-semibold truncate
          ${isCurrentSong ? 'text-primary' : 'text-white'}
        `}>
          {song.title}
        </div>
        
        <div className="text-xs text-gray-400 truncate">
          {song.artist?.name}
          {showAlbum && song.album?.title && (
            <span> • {song.album.title}</span>
          )}
        </div>
      </div>

      <div className="text-xs text-gray-500 hidden sm:block">
        {formatTime(song.duration)}
      </div>

      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
        <FavoriteButton
          itemId={song.id}
          itemType="song"
          initialIsFavorited={song.is_favorited || false}
        />

        <button
          className="p-2 text-gray-400 hover:text-white transition-colors
                     opacity-0 group-hover:opacity-100"
          aria-label="More options"
        >
          <FaEllipsisV size={14} />
        </button>
      </div>

      {isCurrentlyPlaying && (
        <div className="flex items-center gap-0.5">
          <div className="w-1 h-3 bg-primary animate-pulse" style={{ animationDelay: '0ms' }} />
          <div className="w-1 h-4 bg-primary animate-pulse" style={{ animationDelay: '150ms' }} />
          <div className="w-1 h-3 bg-primary animate-pulse" style={{ animationDelay: '300ms' }} />
        </div>
      )}
    </div>
  )
}

export default SongCard