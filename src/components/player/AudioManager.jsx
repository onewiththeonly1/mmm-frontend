// src/components/player/AudioManager.jsx
// This component manages the HTML5 <audio> element
// It's invisible but handles all audio playback events

import { useEffect, useRef } from 'react'
import usePlayerStore from '../../store/playerStore'

/**
 * AudioManager Component
 * 
 * This component:
 * - Creates and manages the HTML5 <audio> element
 * - Listens to audio events (timeupdate, ended, loadedmetadata, etc.)
 * - Syncs audio state with the player store
 * - Is completely invisible (no UI)
 */
function AudioManager() {
  // Create a ref to store the audio element
  const audioRef = useRef(null)

  // Get player store functions
  const {
    setAudioElement,
    updateCurrentTime,
    updateDuration,
    handleSongEnd,
    savePlayerState,
  } = usePlayerStore()

  // Initialize audio element on component mount
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    // Tell the store about this audio element
    setAudioElement(audio)

    /**
     * Event: timeupdate
     * Fires continuously while audio is playing (~4 times per second)
     * Updates the current playback time
     */
    const handleTimeUpdate = () => {
      updateCurrentTime(audio.currentTime)
    }

    /**
     * Event: loadedmetadata
     * Fires when audio file's metadata (duration, etc.) is loaded
     */
    const handleLoadedMetadata = () => {
      updateDuration(audio.duration)
    }

    /**
     * Event: ended
     * Fires when the song finishes playing
     * Automatically plays next song in queue
     */
    const handleEnded = () => {
      handleSongEnd()
    }

    /**
     * Event: pause
     * Fires when audio is paused
     * Save the current state to database
     */
    const handlePause = () => {
      savePlayerState()
    }

    /**
     * Event: error
     * Fires when there's an error loading/playing audio
     */
    const handleError = (e) => {
      console.error('Audio error:', e)
      console.error('Audio error details:', {
        code: audio.error?.code,
        message: audio.error?.message,
      })
    }

    // Attach all event listeners
    audio.addEventListener('timeupdate', handleTimeUpdate)
    audio.addEventListener('loadedmetadata', handleLoadedMetadata)
    audio.addEventListener('ended', handleEnded)
    audio.addEventListener('pause', handlePause)
    audio.addEventListener('error', handleError)

    // Cleanup: Remove event listeners when component unmounts
    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate)
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata)
      audio.removeEventListener('ended', handleEnded)
      audio.removeEventListener('pause', handlePause)
      audio.removeEventListener('error', handleError)
    }
  }, [setAudioElement, updateCurrentTime, updateDuration, handleSongEnd, savePlayerState])

  // Render the audio element (invisible)
  return (
    <audio
      ref={audioRef}
      preload="metadata" // Preload metadata (duration, etc.) but not the full file
    />
  )
}

export default AudioManager