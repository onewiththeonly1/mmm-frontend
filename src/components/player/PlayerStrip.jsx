// src/components/player/PlayerStrip.jsx
// The main player component that stays fixed at the bottom of the screen
// Combines all player sub-components into one persistent player bar

import SongInfo from './SongInfo'
import PlayerControls from './PlayerControls'
import SeekBar from './SeekBar'
import VolumeControl from './VolumeControl'

/**
 * PlayerStrip Component
 * 
 * The persistent music player bar that:
 * - Stays fixed at the bottom of the screen
 * - Shows current song info (left)
 * - Shows playback controls (center)
 * - Shows volume control (right)
 * - Shows seek bar (below controls)
 * - Is visible on ALL pages
 */
function PlayerStrip() {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50">
      {/* Main player bar */}
      <div className="bg-dark-elevated border-t border-gray-800">
        <div className="max-w-screen-2xl mx-auto px-4 py-3">
          
          {/* Top row: Song info | Controls | Volume */}
          <div className="flex items-center justify-between gap-8 mb-2">
            
            {/* LEFT: Song Info (album art, title, artist) */}
            <div className="flex-shrink-0">
              <SongInfo />
            </div>

            {/* CENTER: Playback Controls (previous, play/pause, next) */}
            <div className="flex-shrink-0">
              <PlayerControls />
            </div>

            {/* RIGHT: Volume Control */}
            <div className="flex-shrink-0 w-64 flex justify-end">
              <VolumeControl />
            </div>

          </div>

          {/* Bottom row: Seek Bar */}
          <div className="mt-1">
            <SeekBar />
          </div>

        </div>
      </div>
    </div>
  )
}

export default PlayerStrip