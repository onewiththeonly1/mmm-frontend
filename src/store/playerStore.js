// filepath: src/store/playerStore.js
// Enhanced player store with context-aware queue management
// Fixed: Queue context tracking, tab switching bug, error handling

import { create } from 'zustand'
import { supabase } from '../lib/supabaseClient'

const usePlayerStore = create((set, get) => ({
  // ============================================
  // STATE
  // ============================================
  
  currentSong: null,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 80,
  isMuted: false,
  
  // Queue management
  queue: [],
  queueIndex: 0,
  queueContext: null, // 'songs-tab' or 'album' or null
  currentAlbumId: null, // Track which album is playing
  
  // Audio element
  audioElement: null,
  
  // Loading and error states
  loading: false,
  error: null,
  errorCount: 0, // Track consecutive errors
  
  // Toast message for user feedback
  toastMessage: null,

  // ============================================
  // ACTIONS
  // ============================================

  setAudioElement: (element) => {
    set({ audioElement: element })
  },

  /**
   * Show toast message to user
   */
  showToast: (message) => {
    set({ toastMessage: message })
    setTimeout(() => set({ toastMessage: null }), 3000)
  },

  /**
   * Play a specific song with context awareness
   * * @param {Object} song - Song to play
   * @param {Array} newQueue - Queue of songs
   * @param {Number} queueIndex - Position in queue
   * @param {String} context - 'songs-tab' or 'album'
   * @param {String} albumId - Album ID if context is 'album'
   */
  playSong: async (song, newQueue = null, queueIndex = 0, context = null, albumId = null) => {
    const { audioElement, savePlayerState, playNextOnError } = get()
    
    if (!audioElement) {
      console.error('Audio element not initialized')
      return
    }

    try {
      set({ loading: true, error: null, errorCount: 0 })

      // Update queue and context
      if (newQueue) {
        set({ 
          queue: newQueue, 
          queueIndex,
          queueContext: context,
          currentAlbumId: albumId
        })
      }

      // Get audio URL from Supabase Storage
      const { data: urlData, error: urlError } = await supabase
        .storage
        .from('song-audio')
        .createSignedUrl(song.audio_url, 3600)

      if (urlError) throw urlError

      // Set audio source
      audioElement.src = urlData.signedUrl
      audioElement.load()

      // Update state
      set({
        currentSong: song,
        duration: song.duration || 0,
        currentTime: 0,
        loading: false,
      })

      // Start playing
      await audioElement.play()
      set({ isPlaying: true })

      // Save state to database
      await savePlayerState()
      
    } catch (error) {
      console.error('Error playing song:', error)
      set({ 
        error: error.message, 
        loading: false,
        isPlaying: false,
        errorCount: get().errorCount + 1
      })
      
      // If error, try playing next song (up to 3 consecutive errors)
      if (get().errorCount < 3) {
        console.log('Attempting to play next song due to error...')
        // NOTE: The original code called playNextOnError, but the new snippet
        // introduced error handling within playNextOnError and playPreviousOnError,
        // so we call the next-on-error function.
        setTimeout(() => get().playNextOnError(), 1000) 
      } else {
        get().showToast('Unable to play songs. Check your connection.')
        set({ errorCount: 0 })
      }
    }
  },

  togglePlayPause: async () => {
    const { audioElement, isPlaying, currentSong } = get()
    
    if (!audioElement || !currentSong) return

    try {
      if (isPlaying) {
        audioElement.pause()
        set({ isPlaying: false })
      } else {
        await audioElement.play()
        set({ isPlaying: true })
      }
    } catch (error) {
      console.error('Error toggling play/pause:', error)
      set({ error: error.message })
    }
  },

  /**
   * Play next song with context awareness and circular looping
   * * SONGS TAB CONTEXT:
   * - If not at end: play next song
   * - If at end: loop to first song (circular)
   * * ALBUM CONTEXT:
   * - If not at end: play next song in album
   * - If at end: show "Album finished" and loop to first song
   */
  playNext: () => {
    const { queue, queueIndex, queueContext, currentAlbumId, playSong, showToast } = get()
    
    if (queue.length === 0) {
      console.log('No queue available')
      return
    }

    // ALBUM CONTEXT: Loop back to first song if at end
    if (queueContext === 'album') {
      if (queueIndex < queue.length - 1) {
        // Play next song in album
        const nextIndex = queueIndex + 1
        const nextSong = queue[nextIndex]
        playSong(nextSong, queue, nextIndex, 'album', currentAlbumId)
      } else {
        // End of album - show message and loop to first song
        showToast('🎵 Album finished - replaying from start')
        const firstSong = queue[0]
        playSong(firstSong, queue, 0, 'album', currentAlbumId)
      }
      return
    }

    // SONGS TAB CONTEXT: Circular loop (modulo behavior)
    const nextIndex = (queueIndex + 1) % queue.length // Wraps to 0 if at end
    const nextSong = queue[nextIndex]
    
    // Show message if looping back to first song
    if (nextIndex === 0 && queueIndex === queue.length - 1) {
      showToast('🔁 Back to start of playlist')
    }
    
    playSong(nextSong, queue, nextIndex, queueContext, null)
  },


  /**
   * Play next song on error (skip failed song)
   * Maintains circular loop behavior
   */
  playNextOnError: () => {
    const { queue, queueIndex, queueContext, currentAlbumId, playSong, errorCount } = get()
    
    if (errorCount >= 3) {
      console.error('Too many consecutive errors, stopping playback')
      return
    }

    if (queue.length === 0) return

    // Calculate next index with circular loop
    const nextIndex = (queueIndex + 1) % queue.length
    const nextSong = queue[nextIndex]
    
    playSong(nextSong, queue, nextIndex, queueContext, currentAlbumId)
  },

  /**
   * Play previous song with context awareness and circular looping
   * * SONGS TAB CONTEXT:
   * - If >3 seconds into song: restart current song
   * - If <=3 seconds and not at start: play previous song
   * - If <=3 seconds and at start: loop to last song (circular)
   * * ALBUM CONTEXT:
   * - If >3 seconds into song: restart current song
   * - If <=3 seconds and not at start: play previous song in album
   * - If <=3 seconds and at start: show "Album finished" and loop to last song
   */
  playPrevious: () => {
    const { 
      queue, 
      queueIndex, 
      currentTime, 
      audioElement, 
      queueContext, 
      currentAlbumId, 
      playSong, 
      showToast 
    } = get()
    
    // If more than 3 seconds into song, restart it
    if (currentTime > 3) {
      audioElement.currentTime = 0
      set({ currentTime: 0 })
      return
    }
    
    if (queue.length === 0) {
      console.log('No queue available')
      return
    }

    // ALBUM CONTEXT: Loop to last song if at beginning
    if (queueContext === 'album') {
      if (queueIndex > 0) {
        // Play previous song in album
        const prevIndex = queueIndex - 1
        const prevSong = queue[prevIndex]
        playSong(prevSong, queue, prevIndex, 'album', currentAlbumId)
      } else {
        // Beginning of album - show message and loop to last song
        showToast('🎵 Album finished - jumping to last song')
        const lastIndex = queue.length - 1
        const lastSong = queue[lastIndex]
        playSong(lastSong, queue, lastIndex, 'album', currentAlbumId)
      }
      return
    }

    // SONGS TAB CONTEXT: Circular loop (modulo behavior)
    // If at index 0, (0 - 1 + length) % length = last index
    const prevIndex = (queueIndex - 1 + queue.length) % queue.length
    const prevSong = queue[prevIndex]
    
    // Show message if looping back to last song
    if (prevIndex === queue.length - 1 && queueIndex === 0) {
      showToast('🔁 Jumped to end of playlist')
    }
    
    playSong(prevSong, queue, prevIndex, queueContext, null)
  },
  
  /**
   * Play previous song on error (skip failed song)
   * Maintains circular loop behavior
   */
  playPreviousOnError: () => {
    const { queue, queueIndex, queueContext, currentAlbumId, playSong, errorCount } = get()
    
    if (errorCount >= 3) {
      console.error('Too many consecutive errors, stopping playback')
      return
    }

    if (queue.length === 0) return

    // Calculate previous index with circular loop
    const prevIndex = (queueIndex - 1 + queue.length) % queue.length
    const prevSong = queue[prevIndex]
    
    playSong(prevSong, queue, prevIndex, queueContext, currentAlbumId)
  },

  seekTo: (time) => {
    const { audioElement, duration } = get()
    
    if (audioElement && time >= 0 && time <= duration) {
      audioElement.currentTime = time
      set({ currentTime: time })
    }
  },

  setVolume: (volume) => {
    const { audioElement, savePlayerState } = get()
    
    const clampedVolume = Math.max(0, Math.min(100, volume))
    
    if (audioElement) {
      audioElement.volume = clampedVolume / 100
    }
    
    set({ 
      volume: clampedVolume,
      isMuted: clampedVolume === 0 
    })

    savePlayerState()
  },

  toggleMute: () => {
    const { audioElement, volume, isMuted } = get()
    
    if (!audioElement) return

    if (isMuted) {
      audioElement.volume = volume / 100
      set({ isMuted: false })
    } else {
      audioElement.volume = 0
      set({ isMuted: true })
    }
  },

  /**
   * Update current time
   * CRITICAL: This is called frequently by timeupdate event
   * Don't cause re-renders unnecessarily
   */
  updateCurrentTime: (time) => {
    // Only update if time changed significantly (more than 0.5 seconds)
    // This prevents excessive re-renders
    const currentTime = get().currentTime
    if (Math.abs(time - currentTime) > 0.5) {
      set({ currentTime: time })
    }
  },

  updateDuration: (duration) => {
    set({ duration })
  },

  handleSongEnd: () => {
    const { playNext } = get()
    playNext()
  },

  savePlayerState: async () => {
    const { currentSong, currentTime, volume } = get()
    
    if (!currentSong) return

    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) return

      await supabase
        .from('profiles')
        .update({
          last_played_song_id: currentSong.id,
          last_played_timestamp: Math.floor(currentTime),
          volume: volume,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id)

      console.log('Player state saved')
    } catch (error) {
      console.error('Error saving player state:', error)
    }
  },

  loadPlayerState: async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) return

      const { data: profile } = await supabase
        .from('profiles')
        .select('last_played_song_id, last_played_timestamp, volume')
        .eq('id', user.id)
        .single()

      if (profile?.last_played_song_id) {
        const { data: song } = await supabase
          .from('songs')
          .select(`
            *,
            artist:artists(name),
            album:albums(title, album_art_url)
          `)
          .eq('id', profile.last_played_song_id)
          .single()

        if (song) {
          // --- START RESUME FIX: Load URL and set source ---
          // 1. Get audio URL from Supabase Storage for immediate preloading
          const { data: urlData, error: urlError } = await supabase
            .storage
            .from('song-audio')
            .createSignedUrl(song.audio_url, 3600)

          if (urlError) throw urlError

          const { audioElement } = get()
          if (audioElement) {
            // 2. CRITICAL: Set the audio source immediately.
            // This is required for AudioManager to load metadata (duration).
            audioElement.src = urlData.signedUrl
            audioElement.load()
            audioElement.volume = (profile.volume || 80) / 100
          }
          // --- END RESUME FIX ---

          set({
            currentSong: song,
            currentTime: profile.last_played_timestamp || 0,
            volume: profile.volume || 80,
            duration: song.duration || 0,
            isPlaying: false, // Prevents auto-play
          })

          console.log('Player state loaded and audio element prepared.')
        }
      }
    } catch (error) {
      console.error('Error loading player state:', error)
    }
  },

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
      queue: [],
      queueIndex: 0,
      queueContext: null,
      currentAlbumId: null,
    })
  },
}))

export default usePlayerStore