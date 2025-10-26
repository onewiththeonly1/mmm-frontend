// src/components/player/SeekBar.jsx
// Progress bar that shows song progress and allows seeking

import { useState, useRef } from 'react'
import usePlayerStore from '../../store/playerStore'
import { formatTime } from '../../lib/formatTime'

/**
 * SeekBar Component
 * 
 * Displays:
 * - Current time (left)
 * - Progress bar (center, draggable)
 * - Total duration (right)
 * 
 * Users can:
 * - Click anywhere on the bar to seek
 * - Drag the handle to seek
 */
function SeekBar() {
  // Get state and functions from player store
  const { currentTime, duration, seekTo, currentSong } = usePlayerStore()

  // Local state for seeking (to make dragging smooth)
  const [isDragging, setIsDragging] = useState(false)
  const [dragTime, setDragTime] = useState(0)

  // Ref to the progress bar element
  const progressBarRef = useRef(null)

  // Calculate progress percentage (0-100)
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0
  const displayTime = isDragging ? dragTime : currentTime

  /**
   * Handle click on progress bar
   * Seeks to the clicked position
   */
  const handleProgressClick = (e) => {
    if (!progressBarRef.current || !currentSong) return

    const rect = progressBarRef.current.getBoundingClientRect()
    const clickX = e.clientX - rect.left
    const percentage = clickX / rect.width
    const newTime = percentage * duration

    seekTo(newTime)
  }

  /**
   * Handle mouse down on progress bar (start dragging)
   */
  const handleMouseDown = (e) => {
    if (!currentSong) return
    setIsDragging(true)
    handleProgressClick(e)
  }

  /**
   * Handle mouse move (while dragging)
   */
  const handleMouseMove = (e) => {
    if (!isDragging || !progressBarRef.current) return

    const rect = progressBarRef.current.getBoundingClientRect()
    const clickX = Math.max(0, Math.min(e.clientX - rect.left, rect.width))
    const percentage = clickX / rect.width
    const newTime = percentage * duration

    setDragTime(newTime)
  }

  /**
   * Handle mouse up (stop dragging)
   */
  const handleMouseUp = () => {
    if (isDragging) {
      seekTo(dragTime)
      setIsDragging(false)
    }
  }

  // Attach global mouse move and mouse up listeners when dragging
  if (isDragging && typeof window !== 'undefined') {
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)

    // Cleanup
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }

  // Don't show seek bar if no song is loaded
  if (!currentSong) {
    return null
  }

  return (
    <div className="flex items-center gap-3 w-full">
      {/* CURRENT TIME */}
      <span className="text-xs text-gray-400 w-12 text-right">
        {formatTime(displayTime)}
      </span>

      {/* PROGRESS BAR */}
      <div
        ref={progressBarRef}
        className="flex-1 h-2 bg-gray-700 rounded-full cursor-pointer group relative"
        onClick={handleProgressClick}
        onMouseDown={handleMouseDown}
      >
        {/* Progress fill */}
        <div
          className="h-full bg-primary rounded-full transition-all duration-100 relative"
          style={{ width: `${isDragging ? (dragTime / duration) * 100 : progress}%` }}
        >
          {/* Draggable handle (appears on hover) */}
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full 
                          opacity-0 group-hover:opacity-100 transition-opacity shadow-lg" />
        </div>
      </div>

      {/* TOTAL DURATION */}
      <span className="text-xs text-gray-400 w-12">
        {formatTime(duration)}
      </span>
    </div>
  )
}

export default SeekBar