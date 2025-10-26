// src/components/player/PlayerControls.jsx
// The 3-petal Agya Chakra layout: Previous | Play/Pause | Next
// Always visible, even when no song is loaded (but disabled)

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
 * - Previous button (left petal)
 * - Play/Pause button (center petal, larger)
 * - Next button (right petal)
 * 
 * The "Agya Chakra" design with the center button emphasized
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

  // Controls are always visible but disabled when no song is loaded
  const isDisabled = !currentSong || loading

  return (
    <div className="flex items-center justify-center gap-3">
      {/* PREVIOUS BUTTON (Left Petal) */}
      <button
        onClick={playPrevious}
        disabled={isDisabled}
        className={`
          w-10 h-10 rounded-full flex items-center justify-center
          transition-all duration-200
          ${isDisabled
            ? 'text-gray-700 cursor-not-allowed'
            : 'text-gray-400 hover:text-white hover:bg-gray-800'
          }
        `}
        aria-label="Previous song"
        title="Previous (Left Arrow)"
      >
        <FaStepBackward size={18} />
      </button>

      {/* PLAY/PAUSE BUTTON (Center Petal - Emphasized) */}
      <button
        onClick={togglePlayPause}
        disabled={isDisabled}
        className={`
          w-14 h-14 rounded-full flex items-center justify-center
          transition-all duration-200 transform
          ${isDisabled
            ? 'bg-gray-800 text-gray-700 cursor-not-allowed'
            : 'bg-primary hover:bg-green-400 text-dark hover:scale-105'
          }
        `}
        aria-label={isPlaying ? 'Pause' : 'Play'}
        title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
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

      {/* NEXT BUTTON (Right Petal) */}
      <button
        onClick={playNext}
        disabled={isDisabled}
        className={`
          w-10 h-10 rounded-full flex items-center justify-center
          transition-all duration-200
          ${isDisabled
            ? 'text-gray-700 cursor-not-allowed'
            : 'text-gray-400 hover:text-white hover:bg-gray-800'
          }
        `}
        aria-label="Next song"
        title="Next (Right Arrow)"
      >
        <FaStepForward size={18} />
      </button>
    </div>
  )
}

export default PlayerControls