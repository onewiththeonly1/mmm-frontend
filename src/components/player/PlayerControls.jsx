// src/components/player/PlayerControls.jsx
// Enhanced controls that work even without active playback

import usePlayerStore from '../../store/playerStore'
import { FaPlay, FaPause, FaStepBackward, FaStepForward } from 'react-icons/fa'

function PlayerControls() {
  const {
    isPlaying,
    currentSong,
    queue,
    queueIndex,
    togglePlayPause,
    playNext,
    playPrevious,
    playSong,
    loading,
  } = usePlayerStore()

  /**
   * Handle next button click
   * If no queue exists, fetch songs and create queue
   */
  const handleNext = async () => {
    if (queue.length > 0) {
      playNext()
    } else if (currentSong) {
      // No queue exists, fetch songs to create one
      await initializeQueueAndPlayNext()
    }
  }

  /**
   * Handle previous button click
   */
  const handlePrevious = async () => {
    if (queue.length > 0) {
      playPrevious()
    } else if (currentSong) {
      // No queue exists, fetch songs to create one
      await initializeQueueAndPlayPrevious()
    }
  }

  /**
   * Initialize queue from all songs when no queue exists
   */
  const initializeQueueAndPlayNext = async () => {
    try {
      const { supabase } = await import('../../lib/supabaseClient')
      
      const { data: songs } = await supabase
        .from('songs')
        .select(`
          *,
          artist:artists(name),
          album:albums(title, album_art_url)
        `)
        .order('title')

      if (songs && songs.length > 0) {
        // Find current song index
        const currentIndex = songs.findIndex(s => s.id === currentSong.id)
        const nextIndex = (currentIndex + 1) % songs.length
        
        playSong(songs[nextIndex], songs, nextIndex, 'songs-tab', null)
      }
    } catch (error) {
      console.error('Error initializing queue:', error)
    }
  }

  /**
   * Initialize queue and play previous
   */
  const initializeQueueAndPlayPrevious = async () => {
    try {
      const { supabase } = await import('../../lib/supabaseClient')
      
      const { data: songs } = await supabase
        .from('songs')
        .select(`
          *,
          artist:artists(name),
          album:albums(title, album_art_url)
        `)
        .order('title')

      if (songs && songs.length > 0) {
        const currentIndex = songs.findIndex(s => s.id === currentSong.id)
        const prevIndex = (currentIndex - 1 + songs.length) % songs.length
        
        playSong(songs[prevIndex], songs, prevIndex, 'songs-tab', null)
      }
    } catch (error) {
      console.error('Error initializing queue:', error)
    }
  }

  const isDisabled = loading

  return (
    <div className="flex items-center justify-center gap-3">
      {/* PREVIOUS BUTTON */}
      <button
        onClick={handlePrevious}
        disabled={isDisabled}
        className={`
          w-10 h-10 rounded-full flex items-center justify-center
          transition-all duration-200
          ${isDisabled
            ? 'text-gray-700 cursor-not-allowed'
            : 'text-gray-400 hover:text-white hover:bg-gray-800'
          }
        `}
        aria-label="Previous song"
        title="Previous (Left Arrow)"
      >
        <FaStepBackward size={18} />
      </button>

      {/* PLAY/PAUSE BUTTON */}
      <button
        onClick={togglePlayPause}
        disabled={isDisabled || !currentSong}
        className={`
          w-14 h-14 rounded-full flex items-center justify-center
          transition-all duration-200 transform
          ${isDisabled || !currentSong
            ? 'bg-gray-800 text-gray-700 cursor-not-allowed'
            : 'bg-primary hover:bg-green-400 text-dark hover:scale-105'
          }
        `}
        aria-label={isPlaying ? 'Pause' : 'Play'}
        title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
      >
        {loading ? (
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-dark" />
        ) : isPlaying ? (
          <FaPause size={20} />
        ) : (
          <FaPlay size={20} className="ml-1" />
        )}
      </button>

      {/* NEXT BUTTON */}
      <button
        onClick={handleNext}
        disabled={isDisabled}
        className={`
          w-10 h-10 rounded-full flex items-center justify-center
          transition-all duration-200
          ${isDisabled
            ? 'text-gray-700 cursor-not-allowed'
            : 'text-gray-400 hover:text-white hover:bg-gray-800'
          }
        `}
        aria-label="Next song"
        title="Next (Right Arrow)"
      >
        <FaStepForward size={18} />
      </button>
    </div>
  )
}

export default PlayerControls