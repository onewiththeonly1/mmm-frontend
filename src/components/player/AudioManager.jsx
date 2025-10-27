// src/components/player/AudioManager.jsx
// Enhanced audio manager with robust event handling and queue support

import { useEffect, useRef } from 'react'
import usePlayerStore from '../../store/playerStore'

/**
 * AudioManager Component
 * * Manages the HTML5 <audio> element and all audio events
 * - Invisible component (no UI)
 * - Handles playback, seeking, volume, metadata loading
 * - Syncs with player store
 */
function AudioManager() {
  // Create a ref to store the audio element
  const audioRef = useRef(null)

  // Get player store functions and state
  const {
    setAudioElement,
    updateCurrentTime,
    updateDuration,
    handleSongEnd,
    savePlayerState,
    isPlaying, // New from the 'new' version
    currentSong, // New from the 'new' version
  } = usePlayerStore()

  // Initialize audio element on component mount
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    // Register audio element with store
    setAudioElement(audio)
    console.log('AudioManager: Audio element initialized') // New log

    /**
     * Event: timeupdate
     * Fires continuously during playback (~4 times per second)
     * Updates the current playback time, with a check for existence
     */
    const handleTimeUpdate = () => {
      if (audio.currentTime) { // Enhanced check
        updateCurrentTime(audio.currentTime)
      }
    }

    /**
     * Event: loadedmetadata
     * Fires when audio metadata (duration) is available
     * Updates duration, with check for valid duration and log
     */
    const handleLoadedMetadata = () => {
      if (audio.duration && !isNaN(audio.duration)) { // Enhanced check
        updateDuration(audio.duration)
        console.log('AudioManager: Metadata loaded, duration:', audio.duration) // New log
      }
    }

    /**
     * Event: ended
     * Fires when song finishes playing
     * Automatically triggers next song
     */
    const handleEnded = () => {
      console.log('AudioManager: Song ended, triggering next') // New log
      handleSongEnd()
    }

    /**
     * Event: pause
     * Save state when user pauses, with a check for currentSong
     */
    const handlePause = () => {
      if (currentSong) { // Enhanced check from 'new' version
        savePlayerState()
      }
    }

    /**
     * Event: error
     * Handle audio loading/playback errors
     */
    const handleError = (e) => {
      console.error('AudioManager: Audio error:', { // Enhanced logging from 'new' version
        code: audio.error?.code,
        message: audio.error?.message,
        networkState: audio.networkState,
        readyState: audio.readyState,
      })
    }
    
    // --- New Event Handlers from the 'new' version ---

    /**
     * Event: canplaythrough
     * Fires when enough data is loaded to play
     */
    const handleCanPlayThrough = () => {
      console.log('AudioManager: Can play through')
    }

    /**
     * Event: waiting
     * Fires when playback stops due to buffering
     */
    const handleWaiting = () => {
      console.log('AudioManager: Buffering...')
    }

    /**
     * Event: playing
     * Fires when playback starts/resumes
     */
    const handlePlaying = () => {
      console.log('AudioManager: Playing')
    }

    // --- End New Event Handlers ---


    // Attach all event listeners (including the new ones)
    audio.addEventListener('timeupdate', handleTimeUpdate)
    audio.addEventListener('loadedmetadata', handleLoadedMetadata)
    audio.addEventListener('ended', handleEnded)
    audio.addEventListener('pause', handlePause)
    audio.addEventListener('error', handleError)
    
    // New event listeners
    audio.addEventListener('canplaythrough', handleCanPlayThrough)
    audio.addEventListener('waiting', handleWaiting)
    audio.addEventListener('playing', handlePlaying)

    // Cleanup: Remove all event listeners on unmount (including the new ones)
    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate)
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata)
      audio.removeEventListener('ended', handleEnded)
      audio.removeEventListener('pause', handlePause)
      audio.removeEventListener('error', handleError)
      
      // New event listeners cleanup
      audio.removeEventListener('canplaythrough', handleCanPlayThrough)
      audio.removeEventListener('waiting', handleWaiting)
      audio.removeEventListener('playing', handlePlaying)
      
      console.log('AudioManager: Cleanup complete') // New log
    }
  }, [
    setAudioElement,
    updateCurrentTime,
    updateDuration,
    handleSongEnd,
    savePlayerState,
    currentSong // Added to dependency array from 'new' version
  ])

  // Render the audio element (invisible)
  return (
    <audio
      ref={audioRef}
      preload="metadata" // Preload metadata (duration, etc.) but not the full file
    />
  )
}

export default AudioManager