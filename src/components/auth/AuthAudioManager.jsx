// filepath: src/components/auth/AuthAudioManager.jsx
// Manages background music for authentication pages

import { useEffect, useRef } from 'react'
import { supabase } from '../../lib/supabaseClient'

function AuthAudioManager() {
  const audioRef = useRef(null)

  useEffect(() => {
    const setupAudio = async () => {
      if (!audioRef.current) return

      try {
        // Get signed URL for the background music from app-assets bucket
        const { data: urlData } = await supabase
          .storage
          .from('app-assets')
          .createSignedUrl('auth-background-music.mp3', 3600) // 1 hour expiry

        if (urlData?.signedUrl) {
          audioRef.current.src = urlData.signedUrl
          audioRef.current.volume = 0.3 // 30% volume for background music
          
          // Auto-play when ready (browsers may block this)
          audioRef.current.play().catch(error => {
            console.log('Autoplay prevented:', error)
            // User interaction required for autoplay
          })
        }
      } catch (error) {
        console.error('Error loading auth background music:', error)
      }
    }

    setupAudio()

    // Cleanup: stop audio when component unmounts
    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.src = ''
      }
    }
  }, [])

  return (
    <audio
      ref={audioRef}
      loop
      preload="auto"
      style={{ display: 'none' }}
    />
  )
}

export default AuthAudioManager