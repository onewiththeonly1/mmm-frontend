// filepath: src/store/playerStore.js

import { create } from 'zustand'
import { supabase } from '../lib/supabaseClient'

// Audio URL cache to avoid regenerating signed URLs
const audioUrlCache = new Map()
const CACHE_DURATION = 3000000 // 50 minutes (URLs valid for 1 hour)

/**
 * Get cached or generate new signed URL
 */
async function getCachedAudioUrl(audioPath) {
  const now = Date.now()
  const cached = audioUrlCache.get(audioPath)
  
  if (cached && (now - cached.timestamp) < CACHE_DURATION) {
    console.log('Using cached audio URL for:', audioPath)
    return cached.url
  }
  
  const { data, error } = await supabase
    .storage
    .from('song-audio')
    .createSignedUrl(audioPath, 3600)
  
  if (error) throw error
  
  audioUrlCache.set(audioPath, {
    url: data.signedUrl,
    timestamp: now
  })
  
  console.log('Generated new signed URL for:', audioPath)
  return data.signedUrl
}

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
  queueContext: null,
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

  setAudioElement: (element) => {
    set({ audioElement: element })
    console.log('Audio element set:', !!element)
  },

  showToast: (message) => {
    set({ toastMessage: message })
    setTimeout(() => set({ toastMessage: null }), 3000)
  },

  playSong: async (song, newQueue = null, queueIndex = 0, context = null, albumId = null) => {
    const { audioElement, savePlayerState } = get()
    
    if (!audioElement) {
      console.error('Audio element not initialized')
      get().showToast('Player not ready. Please wait...')
      return
    }

    try {
      set({ loading: true, error: null })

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
      const signedUrl = await getCachedAudioUrl(song.audio_url)

      // Set audio source
      audioElement.src = signedUrl
      audioElement.load()

      // Update state
      set({
        currentSong: song,
        duration: song.duration || 0,
        currentTime: 0,
        loading: false,
        errorCount: 0,
      })

      // Start playing
      await audioElement.play()
      set({ isPlaying: true })

      // Prefetch next song URL
      setTimeout(() => get().prefetchNextSong(), 1000)

      // Save state to database
      await savePlayerState()
      
    } catch (error) {
      console.error('Error playing song:', error)
      
      // Ignore AbortError - it's expected when rapidly skipping songs
      if (error.name === 'AbortError') {
        console.log('Play interrupted by new song load (expected behavior)')
        set({ loading: false, error: null })
        return
      }
      
      set({ 
        error: error.message, 
        loading: false,
        isPlaying: false,
        errorCount: get().errorCount + 1
      })
      
      if (get().errorCount < 3) {
        console.log('Attempting to play next song due to error...')
        setTimeout(() => get().playNextOnError(), 1000)
      } else {
        get().showToast('Unable to play songs. Check your connection.')
        set({ errorCount: 0 })
      }
    }
  },

  prefetchNextSong: async () => {
    const { queue, queueIndex } = get()
    
    if (queue.length === 0) return
    
    const nextIndex = (queueIndex + 1) % queue.length
    const nextSong = queue[nextIndex]
    
    if (nextSong) {
      try {
        await getCachedAudioUrl(nextSong.audio_url)
        console.log('URL ready for next song:', nextSong.title)
      } catch (error) {
        console.error('Error prefetching:', error)
      }
    }
  },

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

  playNext: () => {
    const { queue, queueIndex, queueContext, currentAlbumId, playSong, showToast } = get()
    
    if (queue.length === 0) {
      console.log('No queue available')
      showToast('No more songs in queue')
      return
    }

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

    const nextIndex = (queueIndex + 1) % queue.length
    const nextSong = queue[nextIndex]
    
    if (nextIndex === 0 && queueIndex === queue.length - 1) {
      showToast('🔁 Back to start of playlist')
    }
    
    playSong(nextSong, queue, nextIndex, queueContext, null)
  },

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

    const prevIndex = (queueIndex - 1 + queue.length) % queue.length
    const prevSong = queue[prevIndex]
    
    if (prevIndex === queue.length - 1 && queueIndex === 0) {
      showToast('🔁 Jumped to end of playlist')
    }
    
    playSong(prevSong, queue, prevIndex, queueContext, null)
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

    // Debounce save to avoid excessive DB writes
    clearTimeout(get()._volumeSaveTimeout)
    const timeout = setTimeout(() => savePlayerState(), 500)
    set({ _volumeSaveTimeout: timeout })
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

  updateCurrentTime: (time) => {
    const currentTime = get().currentTime
    if (Math.abs(time - currentTime) > 0.5) {
      set({ currentTime: time })
      
      // Auto-save position every 10 seconds
      const { _lastSaveTime = 0 } = get()
      const now = Date.now()
      if (now - _lastSaveTime > 10000) {
        set({ _lastSaveTime: now })
        get().savePlayerState()
      }
    }
  },

  updateDuration: (duration) => {
    set({ duration })
  },

  handleSongEnd: () => {
    console.log('Song ended, playing next...')
    const { playNext } = get()
    playNext()
  },

  /**
   * Save player state to database
   * CRITICAL FIX: Ensure currentTime is captured correctly
   */
  savePlayerState: async () => {
    const { currentSong, currentTime, volume, audioElement } = get()
    
    if (!currentSong) return

    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) return

      // Use audioElement.currentTime as fallback if state currentTime is 0
      const timeToSave = currentTime > 0 ? currentTime : (audioElement?.currentTime || 0)

      console.log('Saving player state:', {
        song: currentSong.title,
        timestamp: Math.floor(timeToSave),
        volume
      })

      const { error } = await supabase
        .from('profiles')
        .update({
          last_played_song_id: currentSong.id,
          last_played_timestamp: Math.floor(timeToSave),
          volume: volume,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id)

      if (error) throw error

      console.log('Player state saved successfully')
    } catch (error) {
      console.error('Error saving player state:', error)
    }
  },

  /**
   * Load player state from database (resume playback)
   * CRITICAL FIX: Wait for audio to be fully ready before seeking
   */
  loadPlayerState: async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) return

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('last_played_song_id, last_played_timestamp, volume')
        .eq('id', user.id)
        .single()

      if (profileError) throw profileError

      console.log('Profile data:', profile)

      if (profile?.last_played_song_id) {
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

        if (song) {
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

          // Get audio URL
          const signedUrl = await getCachedAudioUrl(song.audio_url)

          // Set volume first
          audioElement.volume = (profile.volume || 80) / 100

          // Set audio source
          audioElement.src = signedUrl
          
          // Wait for BOTH loadedmetadata AND canplay
          await new Promise((resolve) => {
            let metadataLoaded = false
            let canPlay = false
            
            const checkReady = () => {
              if (metadataLoaded && canPlay) {
                resolve()
              }
            }
            
            const handleMetadata = () => {
              metadataLoaded = true
              audioElement.removeEventListener('loadedmetadata', handleMetadata)
              checkReady()
            }
            
            const handleCanPlay = () => {
              canPlay = true
              audioElement.removeEventListener('canplay', handleCanPlay)
              checkReady()
            }
            
            audioElement.addEventListener('loadedmetadata', handleMetadata)
            audioElement.addEventListener('canplay', handleCanPlay)
            audioElement.load()
          })

          // NOW set the timestamp - audio is fully ready
          const savedTime = profile.last_played_timestamp || 0
          
          console.log('Setting currentTime to:', savedTime)
          
          if (savedTime > 0 && savedTime < (song.duration || audioElement.duration)) {
            audioElement.currentTime = savedTime
          }

          // Update state (but don't auto-play)
          set({
            currentSong: song,
            currentTime: savedTime,
            volume: profile.volume || 80,
            duration: song.duration || audioElement.duration || 0,
            isPlaying: false,
          })

          console.log(`Player state loaded. Resumed at ${savedTime}s`)
        }
      }
    } catch (error) {
      console.error('Error loading player state:', error)
      set({
        currentSong: null,
        isPlaying: false,
        error: null
      })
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
  
  // Internal state
  _lastSaveTime: 0,
  _volumeSaveTimeout: null,
}))

export default usePlayerStore