// src/store/playerStore.js
// Enhanced player store with context-aware queue management and proper resume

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
  currentAlbumId: null,
  
  // Audio element
  audioElement: null,
  
  // Loading and error states
  loading: false,
  error: null,
  errorCount: 0,
  
  // Toast message
  toastMessage: null,

  // ============================================
  // ACTIONS
  // ============================================

  /**
   * Set audio element reference
   * CRITICAL: This must be called before any audio operations
   */
  setAudioElement: (element) => {
    set({ audioElement: element })
    console.log('Audio element set:', !!element)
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
   */
  playSong: async (song, newQueue = null, queueIndex = 0, context = null, albumId = null) => {
    const { audioElement, savePlayerState } = get()
    
    if (!audioElement) {
      console.error('Audio element not initialized')
      get().showToast('Player not ready. Please wait...')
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
        setTimeout(() => get().playNextOnError(), 1000)
      } else {
        get().showToast('Unable to play songs. Check your connection.')
        set({ errorCount: 0 })
      }
    }
  },

  /**
   * Toggle play/pause
   * If no song is loaded, this will play the current song from resume state
   */
  togglePlayPause: async () => {
    const { audioElement, isPlaying, currentSong } = get()
    
    if (!audioElement) {
      console.error('Audio element not initialized')
      return
    }

    if (!currentSong) {
      console.log('No song loaded')
      return
    }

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
   */
  playNext: () => {
    const { queue, queueIndex, queueContext, currentAlbumId, playSong, showToast } = get()
    
    if (queue.length === 0) {
      console.log('No queue available')
      showToast('No more songs in queue')
      return
    }

    // ALBUM CONTEXT: Loop back to first song if at end
    if (queueContext === 'album') {
      if (queueIndex < queue.length - 1) {
        const nextIndex = queueIndex + 1
        const nextSong = queue[nextIndex]
        playSong(nextSong, queue, nextIndex, 'album', currentAlbumId)
      } else {
        showToast('🎵 Album finished - replaying from start')
        const firstSong = queue[0]
        playSong(firstSong, queue, 0, 'album', currentAlbumId)
      }
      return
    }

    // SONGS TAB CONTEXT: Circular loop (modulo behavior)
    const nextIndex = (queueIndex + 1) % queue.length
    const nextSong = queue[nextIndex]
    
    if (nextIndex === 0 && queueIndex === queue.length - 1) {
      showToast('🔁 Back to start of playlist')
    }
    
    playSong(nextSong, queue, nextIndex, queueContext, null)
  },

  /**
   * Play next song on error
   */
  playNextOnError: () => {
    const { queue, queueIndex, queueContext, currentAlbumId, playSong, errorCount } = get()
    
    if (errorCount >= 3) {
      console.error('Too many consecutive errors, stopping playback')
      return
    }

    if (queue.length === 0) return

    const nextIndex = (queueIndex + 1) % queue.length
    const nextSong = queue[nextIndex]
    
    playSong(nextSong, queue, nextIndex, queueContext, currentAlbumId)
  },

  /**
   * Play previous song with context awareness and circular looping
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
      showToast('No previous songs in queue')
      return
    }

    // ALBUM CONTEXT: Loop to last song if at beginning
    if (queueContext === 'album') {
      if (queueIndex > 0) {
        const prevIndex = queueIndex - 1
        const prevSong = queue[prevIndex]
        playSong(prevSong, queue, prevIndex, 'album', currentAlbumId)
      } else {
        showToast('🎵 Album finished - jumping to last song')
        const lastIndex = queue.length - 1
        const lastSong = queue[lastIndex]
        playSong(lastSong, queue, lastIndex, 'album', currentAlbumId)
      }
      return
    }

    // SONGS TAB CONTEXT: Circular loop
    const prevIndex = (queueIndex - 1 + queue.length) % queue.length
    const prevSong = queue[prevIndex]
    
    if (prevIndex === queue.length - 1 && queueIndex === 0) {
      showToast('🔁 Jumped to end of playlist')
    }
    
    playSong(prevSong, queue, prevIndex, queueContext, null)
  },

  /**
   * Play previous song on error
   */
  playPreviousOnError: () => {
    const { queue, queueIndex, queueContext, currentAlbumId, playSong, errorCount } = get()
    
    if (errorCount >= 3) {
      console.error('Too many consecutive errors, stopping playback')
      return
    }

    if (queue.length === 0) return

    const prevIndex = (queueIndex - 1 + queue.length) % queue.length
    const prevSong = queue[prevIndex]
    
    playSong(prevSong, queue, prevIndex, queueContext, currentAlbumId)
  },

  /**
   * Seek to specific time
   */
  seekTo: (time) => {
    const { audioElement, duration } = get()
    
    if (audioElement && time >= 0 && time <= duration) {
      audioElement.currentTime = time
      set({ currentTime: time })
    }
  },

  /**
   * Set volume
   */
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

  /**
   * Toggle mute
   */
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
   * Update current time (called by audio timeupdate event)
   */
  updateCurrentTime: (time) => {
    const currentTime = get().currentTime
    // Only update if changed significantly (reduces re-renders)
    if (Math.abs(time - currentTime) > 0.5) {
      set({ currentTime: time })
    }
  },

  /**
   * Update duration (called when metadata loads)
   */
  updateDuration: (duration) => {
    set({ duration })
  },

  /**
   * Handle when song ends - automatically play next
   */
  handleSongEnd: () => {
    console.log('Song ended, playing next...')
    const { playNext } = get()
    playNext()
  },

  /**
   * Save player state to database
   */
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

  /**
   * Load player state from database (resume playback)
   * CRITICAL: This should only prepare the song, not auto-play
   */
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
          // Get audio URL
          const { data: urlData, error: urlError } = await supabase
            .storage
            .from('song-audio')
            .createSignedUrl(song.audio_url, 3600)

          if (urlError) {
            console.error('Error getting audio URL:', urlError)
            return
          }

          // Wait for audio element to be ready
          const waitForAudio = () => {
            return new Promise((resolve) => {
              const checkAudio = () => {
                const { audioElement } = get()
                if (audioElement) {
                  resolve(audioElement)
                } else {
                  setTimeout(checkAudio, 100)
                }
              }
              checkAudio()
            })
          }

          const audioElement = await waitForAudio()

          // Set audio source (but don't play)
          audioElement.src = urlData.signedUrl
          audioElement.volume = (profile.volume || 80) / 100
          
          // Wait for metadata to load
          await new Promise((resolve) => {
            audioElement.addEventListener('loadedmetadata', resolve, { once: true })
            audioElement.load()
          })

          // Seek to saved position
          if (profile.last_played_timestamp) {
            audioElement.currentTime = profile.last_played_timestamp
          }

          // Update state (but don't auto-play)
          set({
            currentSong: song,
            currentTime: profile.last_played_timestamp || 0,
            volume: profile.volume || 80,
            duration: song.duration || audioElement.duration || 0,
            isPlaying: false, // Don't auto-play
          })

          console.log('Player state loaded successfully. Ready to play.')
        }
      }
    } catch (error) {
      console.error('Error loading player state:', error)
      // Don't crash the app if resume fails
      set({
        currentSong: null,
        isPlaying: false,
        error: null
      })
    }
  },

  /**
   * Clear current song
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
      queue: [],
      queueIndex: 0,
      queueContext: null,
      currentAlbumId: null,
    })
  },
}))

export default usePlayerStore