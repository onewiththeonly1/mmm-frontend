// src/components/player/PlayerStrip.jsx
// The main player component that stays fixed at the bottom of the screen
// Layout: Song Info (left) | Controls (center) | Volume (right)

import SongInfo from './SongInfo'
import PlayerControls from './PlayerControls'
import SeekBar from './SeekBar'
import VolumeControl from './VolumeControl'
import usePlayerStore from '../../store/playerStore'

/**
 * PlayerStrip Component
 * 
 * The persistent music player bar that:
 * - Stays fixed at the bottom of the screen
 * - Shows current song info (left)
 * - Shows playback controls in "Agya Chakra" 3-petal layout (center)
 * - Shows volume control (right)
 * - Shows seek bar (spans full width below)
 * - Is visible on ALL pages when user is authenticated
 */
function PlayerStrip() {
  const currentSong = usePlayerStore((state) => state.currentSong)

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-dark-elevated border-t border-gray-800">
      <div className="max-w-screen-2xl mx-auto px-4">
        
        {/* Main Player Row */}
        <div className="flex items-center justify-between gap-4 py-3">
          
          {/* LEFT: Song Info (album art, title, artist) */}
          <div className="flex-shrink-0 w-64">
            <SongInfo />
          </div>

          {/* CENTER: Playback Controls (Prev | Play/Pause | Next) */}
          {/* This is the "Agya Chakra" 3-petal layout */}
          <div className="flex-shrink-0">
            <PlayerControls />
          </div>

          {/* RIGHT: Volume Control */}
          <div className="flex-shrink-0 w-64 flex justify-end">
            <VolumeControl />
          </div>

        </div>

        {/* Seek Bar Row (Full Width) */}
        {currentSong && (
          <div className="pb-2">
            <SeekBar />
          </div>
        )}

      </div>
    </div>
  )
}

export default PlayerStrip