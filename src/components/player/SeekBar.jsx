// src/components/player/SeekBar.jsx
// Progress bar component with smooth dragging and clicking
// Fixed: Disappearing issue, drag smoothness, responsiveness

import { useState, useRef, useEffect } from 'react'
import usePlayerStore from '../../store/playerStore'
import { formatTime } from '../../lib/formatTime'

/**
 * SeekBar Component
 * 
 * Features:
 * - Click anywhere to seek
 * - Drag handle to seek smoothly
 * - Shows current time and total duration
 * - Visual feedback during interaction
 */
function SeekBar() {
  const { currentTime, duration, seekTo, currentSong } = usePlayerStore()

  // Local state for smooth dragging experience
  const [isDragging, setIsDragging] = useState(false)
  const [localTime, setLocalTime] = useState(0)
  
  // Refs
  const progressBarRef = useRef(null)
  const animationFrameRef = useRef(null)

  // Use local time while dragging, otherwise use store time
  const displayTime = isDragging ? localTime : currentTime
  const progress = duration > 0 ? (displayTime / duration) * 100 : 0

  /**
   * Calculate time from mouse position
   */
  const getTimeFromPosition = (clientX) => {
    if (!progressBarRef.current) return 0
    
    const rect = progressBarRef.current.getBoundingClientRect()
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width))
    const percentage = x / rect.width
    return percentage * duration
  }

  /**
   * Handle mouse/touch start (begin drag or click)
   */
  const handleStart = (e) => {
    if (!currentSong) return
    
    e.preventDefault()
    const clientX = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX
    const newTime = getTimeFromPosition(clientX)
    
    setIsDragging(true)
    setLocalTime(newTime)
  }

  /**
   * Handle mouse/touch move (dragging)
   */
  const handleMove = (e) => {
    if (!isDragging) return
    
    e.preventDefault()
    const clientX = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX
    const newTime = getTimeFromPosition(clientX)
    
    // Use requestAnimationFrame for smooth updates
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current)
    }
    
    animationFrameRef.current = requestAnimationFrame(() => {
      setLocalTime(newTime)
    })
  }

  /**
   * Handle mouse/touch end (finish drag or click)
   */
  const handleEnd = () => {
    if (!isDragging) return
    
    setIsDragging(false)
    seekTo(localTime) // Apply the seek
    
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current)
    }
  }

  /**
   * Handle direct click on progress bar (not dragging)
   */
  const handleClick = (e) => {
    if (!currentSong || isDragging) return
    
    const newTime = getTimeFromPosition(e.clientX)
    seekTo(newTime)
  }

  /**
   * Set up global event listeners for dragging
   */
  useEffect(() => {
    if (!isDragging) return

    const handleGlobalMove = (e) => handleMove(e)
    const handleGlobalEnd = () => handleEnd()

    // Mouse events
    window.addEventListener('mousemove', handleGlobalMove)
    window.addEventListener('mouseup', handleGlobalEnd)
    
    // Touch events
    window.addEventListener('touchmove', handleGlobalMove, { passive: false })
    window.addEventListener('touchend', handleGlobalEnd)

    return () => {
      window.removeEventListener('mousemove', handleGlobalMove)
      window.removeEventListener('mouseup', handleGlobalEnd)
      window.removeEventListener('touchmove', handleGlobalMove)
      window.removeEventListener('touchend', handleGlobalEnd)
    }
  }, [isDragging, localTime])

  // Cleanup animation frame on unmount
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [])

  // Don't render if no song loaded
  if (!currentSong) {
    return null
  }

  return (
    <div className="flex items-center gap-3 w-full select-none">
      {/* CURRENT TIME */}
      <span className="text-xs text-gray-400 w-12 text-right tabular-nums">
        {formatTime(displayTime)}
      </span>

      {/* PROGRESS BAR */}
      <div
        ref={progressBarRef}
        className="flex-1 h-2 bg-gray-700 rounded-full cursor-pointer group relative touch-none"
        onClick={handleClick}
        onMouseDown={handleStart}
        onTouchStart={handleStart}
      >
        {/* Progress fill */}
        <div
          className="h-full bg-primary rounded-full relative transition-none"
          style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
        >
          {/* Draggable handle */}
          <div 
            className={`
              absolute right-0 top-1/2 -translate-y-1/2 
              w-4 h-4 bg-white rounded-full shadow-lg
              transition-opacity
              ${isDragging ? 'opacity-100 scale-125' : 'opacity-0 group-hover:opacity-100'}
            `}
            style={{ 
              cursor: isDragging ? 'grabbing' : 'grab',
              transition: isDragging ? 'none' : 'opacity 0.2s, transform 0.2s'
            }}
          />
        </div>

        {/* Hover preview (shows where click will seek to) */}
        {!isDragging && (
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 pointer-events-none">
            <div 
              className="absolute top-1/2 -translate-y-1/2 w-1 h-4 bg-white/50 rounded"
              style={{ 
                left: 'var(--mouse-x, 0)',
                display: 'none' // Will be shown via JS if needed
              }}
            />
          </div>
        )}
      </div>

      {/* TOTAL DURATION */}
      <span className="text-xs text-gray-400 w-12 tabular-nums">
        {formatTime(duration)}
      </span>
    </div>
  )
}

export default SeekBar