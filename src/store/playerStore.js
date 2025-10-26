// src/store/playerStore.js
// Zustand store for managing the global music player state
// This controls: currently playing song, play/pause state, volume, queue, etc.

import { create } from 'zustand'
import { supabase } from '../lib/supabaseClient'

/**
 * PLAYER STORE
 * 
 * This is the brain of your music player. It manages:
 * - currentSong: The song currently loaded in the player
 * - isPlaying: Whether music is actively playing
 * - currentTime: Current playback position (in seconds)
 * - duration: Total song length (in seconds)
 * - volume: Volume level (0-100)
 * - queue: Array of upcoming songs
 * - queueIndex: Position in the queue
 * - audioElement: Reference to the HTML5 <audio> element
 */
const usePlayerStore = create((set, get) => ({
  // ============================================
  // STATE
  // ============================================
  
  currentSong: null,        // Currently loaded song object {id, title, artist, album, audio_url, etc.}
  isPlaying: false,         // Is music playing right now?
  currentTime: 0,           // Current playback position in seconds
  duration: 0,              // Total song duration in seconds
  volume: 80,               // Volume level (0-100)
  isMuted: false,           // Is audio muted?
  
  // Queue management
  queue: [],                // Array of song objects in the queue
  queueIndex: 0,            // Current position in queue (which song is playing)
  
  // Audio element reference (set when component mounts)
  audioElement: null,
  
  // Loading states
  loading: false,           // Is a song loading?
  error: null,              // Error message if something goes wrong

  // ============================================
  // ACTIONS
  // ============================================

  /**
   * Set the HTML5 audio element reference
   * Called once when the Audio component mounts
   * 
   * @param {HTMLAudioElement} element - The <audio> DOM element
   */
  setAudioElement: (element) => {
    set({ audioElement: element })
  },

  /**
   * Play a specific song
   * This is the main function you'll call from anywhere in your app
   * 
   * @param {Object} song - Song object with {id, title, artist, album, audio_url, duration, etc.}
   * @param {Array} newQueue - Optional: Array of songs to set as new queue
   * @param {Number} queueIndex - Optional: Index of this song in the queue
   */
  playSong: async (song, newQueue = null, queueIndex = 0) => {
    const { audioElement, savePlayerState } = get()
    
    if (!audioElement) {
      console.error('Audio element not initialized')
      return
    }

    try {
      set({ loading: true, error: null })

      // If a new queue is provided, update it
      if (newQueue) {
        set({ queue: newQueue, queueIndex })
      }

      // Get the audio file URL from Supabase Storage
      // audio_url is stored as a path like "song-audio/file.mp3"
      const { data: urlData, error: urlError } = await supabase
        .storage
        .from('song-audio')
        .createSignedUrl(song.audio_url, 3600) // URL valid for 1 hour

      if (urlError) throw urlError

      // Set the audio source and load it
      audioElement.src = urlData.signedUrl
      audioElement.load()

      // Update state with new song
      set({
        currentSong: song,
        duration: song.duration || 0,
        currentTime: 0,
        loading: false,
      })

      // Start playing
      await audioElement.play()
      set({ isPlaying: true })

      // Save to database (for "Resume Playback" feature)
      await savePlayerState()
    } catch (error) {
      console.error('Error playing song:', error)
      set({ 
        error: error.message, 
        loading: false,
        isPlaying: false 
      })
    }
  },

  /**
   * Toggle play/pause
   * If playing, pause. If paused, play.
   */
  togglePlayPause: async () => {
    const { audioElement, isPlaying, currentSong } = get()
    
    if (!audioElement || !currentSong) return

    try {
      if (isPlaying) {
        // Pause
        audioElement.pause()
        set({ isPlaying: false })
      } else {
        // Play
        await audioElement.play()
        set({ isPlaying: true })
      }
    } catch (error) {
      console.error('Error toggling play/pause:', error)
      set({ error: error.message })
    }
  },

  /**
   * Play the next song in queue
   */
  playNext: () => {
    const { queue, queueIndex, playSong } = get()
    
    // Check if there's a next song
    if (queueIndex < queue.length - 1) {
      const nextIndex = queueIndex + 1
      const nextSong = queue[nextIndex]
      
      set({ queueIndex: nextIndex })
      playSong(nextSong, queue, nextIndex)
    } else {
      console.log('End of queue')
    }
  },

  /**
   * Play the previous song in queue
   */
  playPrevious: () => {
    const { queue, queueIndex, playSong, currentTime, audioElement } = get()
    
    // If we're more than 3 seconds into the song, restart it
    if (currentTime > 3) {
      audioElement.currentTime = 0
      set({ currentTime: 0 })
      return
    }
    
    // Otherwise, go to previous song
    if (queueIndex > 0) {
      const prevIndex = queueIndex - 1
      const prevSong = queue[prevIndex]
      
      set({ queueIndex: prevIndex })
      playSong(prevSong, queue, prevIndex)
    } else {
      console.log('Already at first song')
    }
  },

  /**
   * Seek to a specific time in the song
   * 
   * @param {Number} time - Time in seconds to seek to
   */
  seekTo: (time) => {
    const { audioElement } = get()
    
    if (audioElement) {
      audioElement.currentTime = time
      set({ currentTime: time })
    }
  },

  /**
   * Set volume level
   * 
   * @param {Number} volume - Volume level (0-100)
   */
  setVolume: (volume) => {
    const { audioElement, savePlayerState } = get()
    
    // Clamp volume between 0 and 100
    const clampedVolume = Math.max(0, Math.min(100, volume))
    
    if (audioElement) {
      // HTML5 audio volume is 0-1, so divide by 100
      audioElement.volume = clampedVolume / 100
    }
    
    set({ 
      volume: clampedVolume,
      isMuted: clampedVolume === 0 
    })

    // Save volume preference to database
    savePlayerState()
  },

  /**
   * Toggle mute
   */
  toggleMute: () => {
    const { audioElement, volume, isMuted } = get()
    
    if (!audioElement) return

    if (isMuted) {
      // Unmute: restore previous volume
      audioElement.volume = volume / 100
      set({ isMuted: false })
    } else {
      // Mute: set volume to 0
      audioElement.volume = 0
      set({ isMuted: true })
    }
  },

  /**
   * Update current time (called by audio element's timeupdate event)
   * 
   * @param {Number} time - Current time in seconds
   */
  updateCurrentTime: (time) => {
    set({ currentTime: time })
  },

  /**
   * Update duration (called when audio metadata loads)
   * 
   * @param {Number} duration - Total duration in seconds
   */
  updateDuration: (duration) => {
    set({ duration })
  },

  /**
   * Handle when song ends
   * Automatically play next song in queue
   */
  handleSongEnd: () => {
    const { playNext } = get()
    playNext()
  },

  /**
   * Save player state to database (for "Resume Playback")
   * Saves: current song ID, current timestamp, volume
   */
  savePlayerState: async () => {
    const { currentSong, currentTime, volume } = get()
    
    if (!currentSong) return

    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) return

      // Update user's profile with current player state
      const { error } = await supabase
        .from('profiles')
        .update({
          last_played_song_id: currentSong.id,
          last_played_timestamp: Math.floor(currentTime),
          volume: volume,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id)

      if (error) throw error

      console.log('Player state saved to database')
    } catch (error) {
      console.error('Error saving player state:', error)
    }
  },

  /**
   * Load saved player state from database (Resume Playback)
   * Called when app loads
   */
  loadPlayerState: async () => {
    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) return

      // Get user's profile with saved player state
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('last_played_song_id, last_played_timestamp, volume')
        .eq('id', user.id)
        .single()

      if (profileError) throw profileError

      // If user has a saved song, load it
      if (profile.last_played_song_id) {
        // Fetch the song details
        const { data: song, error: songError } = await supabase
          .from('songs')
          .select(`
            *,
            artist:artists(name),
            album:albums(title, album_art_url)
          `)
          .eq('id', profile.last_played_song_id)
          .single()

        if (songError) throw songError

        // Set the song (but don't auto-play)
        set({
          currentSong: song,
          currentTime: profile.last_played_timestamp || 0,
          volume: profile.volume || 80,
          duration: song.duration || 0,
        })

        // Set volume on audio element
        const { audioElement } = get()
        if (audioElement) {
          audioElement.volume = (profile.volume || 80) / 100
        }

        console.log('Player state loaded from database')
      }
    } catch (error) {
      console.error('Error loading player state:', error)
    }
  },

  /**
   * Clear current song and stop playback
   */
  clearSong: () => {
    const { audioElement } = get()
    
    if (audioElement) {
      audioElement.pause()
      audioElement.src = ''
    }

    set({
      currentSong: null,
      isPlaying: false,
      currentTime: 0,
      duration: 0,
    })
  },
}))

export default usePlayerStore