// src/components/player/VolumeControl.jsx
// Volume slider and mute button

import { useState } from 'react'
import usePlayerStore from '../../store/playerStore'
import { 
  FaVolumeUp, 
  FaVolumeMute, 
  FaVolumeDown 
} from 'react-icons/fa'

/**
 * VolumeControl Component
 * 
 * Displays:
 * - Volume icon (changes based on volume level)
 * - Volume slider (appears on hover)
 * - Mute/unmute functionality
 */
function VolumeControl() {
  const { volume, isMuted, setVolume, toggleMute } = usePlayerStore()
  const [showSlider, setShowSlider] = useState(false)

  /**
   * Get the appropriate volume icon based on current volume
   */
  const VolumeIcon = () => {
    if (isMuted || volume === 0) return <FaVolumeMute size={20} />
    if (volume < 50) return <FaVolumeDown size={20} />
    return <FaVolumeUp size={20} />
  }

  /**
   * Handle volume change from slider
   */
  const handleVolumeChange = (e) => {
    const newVolume = parseInt(e.target.value)
    setVolume(newVolume)
  }

  return (
    <div 
      className="flex items-center gap-2 relative"
      onMouseEnter={() => setShowSlider(true)}
      onMouseLeave={() => setShowSlider(false)}
    >
      {/* VOLUME ICON / MUTE BUTTON */}
      <button
        onClick={toggleMute}
        className="text-gray-400 hover:text-white transition-colors p-2"
        aria-label={isMuted ? 'Unmute' : 'Mute'}
      >
        <VolumeIcon />
      </button>

      {/* VOLUME SLIDER (appears on hover) */}
      <div className={`
        transition-all duration-200 overflow-hidden
        ${showSlider ? 'w-24 opacity-100' : 'w-0 opacity-0'}
      `}>
        <input
          type="range"
          min="0"
          max="100"
          value={isMuted ? 0 : volume}
          onChange={handleVolumeChange}
          className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer
                     [&::-webkit-slider-thumb]:appearance-none
                     [&::-webkit-slider-thumb]:w-3
                     [&::-webkit-slider-thumb]:h-3
                     [&::-webkit-slider-thumb]:rounded-full
                     [&::-webkit-slider-thumb]:bg-white
                     [&::-webkit-slider-thumb]:cursor-pointer
                     [&::-moz-range-thumb]:w-3
                     [&::-moz-range-thumb]:h-3
                     [&::-moz-range-thumb]:rounded-full
                     [&::-moz-range-thumb]:bg-white
                     [&::-moz-range-thumb]:border-0
                     [&::-moz-range-thumb]:cursor-pointer"
          aria-label="Volume"
        />
      </div>

      {/* VOLUME PERCENTAGE (optional, shows on hover) */}
      {showSlider && (
        <span className="text-xs text-gray-400 w-8">
          {isMuted ? 0 : volume}
        </span>
      )}
    </div>
  )
}

export default VolumeControl