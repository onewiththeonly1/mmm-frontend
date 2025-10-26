// src/components/player/PlayerControls.jsx
// The 3-petal Agya Chakra layout: Previous | Play/Pause | Next

import usePlayerStore from '../../store/playerStore'
import { 
  FaPlay, 
  FaPause, 
  FaStepBackward, 
  FaStepForward 
} from 'react-icons/fa'

/**
 * PlayerControls Component
 * 
 * Displays the main playback controls in a 3-button layout:
 * - Previous button (left)
 * - Play/Pause button (center, larger)
 * - Next button (right)
 */
function PlayerControls() {
  // Get state and functions from player store
  const {
    isPlaying,
    currentSong,
    togglePlayPause,
    playNext,
    playPrevious,
    loading,
  } = usePlayerStore()

  // Don't show controls if no song is loaded
  if (!currentSong) {
    return (
      <div className="flex items-center gap-4">
        <div className="text-gray-600 text-sm">No song loaded</div>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2">
      {/* PREVIOUS BUTTON */}
      <button
        onClick={playPrevious}
        disabled={loading}
        className="w-10 h-10 rounded-full flex items-center justify-center
                   text-gray-400 hover:text-white hover:bg-gray-800
                   transition-all duration-200 disabled:opacity-50"
        aria-label="Previous song"
      >
        <FaStepBackward size={18} />
      </button>

      {/* PLAY/PAUSE BUTTON (Center, larger) */}
      <button
        onClick={togglePlayPause}
        disabled={loading}
        className="w-14 h-14 rounded-full flex items-center justify-center
                   bg-primary hover:bg-green-400 text-dark
                   transition-all duration-200 transform hover:scale-105
                   disabled:opacity-50 disabled:cursor-not-allowed"
        aria-label={isPlaying ? 'Pause' : 'Play'}
      >
        {loading ? (
          // Loading spinner
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-dark" />
        ) : isPlaying ? (
          <FaPause size={20} />
        ) : (
          <FaPlay size={20} className="ml-1" /> // Slight offset to center the play icon
        )}
      </button>

      {/* NEXT BUTTON */}
      <button
        onClick={playNext}
        disabled={loading}
        className="w-10 h-10 rounded-full flex items-center justify-center
                   text-gray-400 hover:text-white hover:bg-gray-800
                   transition-all duration-200 disabled:opacity-50"
        aria-label="Next song"
      >
        <FaStepForward size={18} />
      </button>
    </div>
  )
}

export default PlayerControls