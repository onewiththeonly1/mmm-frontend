// filepath: src/components/auth/AuthAudioManager.jsx
// Manages background music for authentication pages

import { useEffect, useRef, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'

function AuthAudioManager() {
  const audioRef = useRef(null)
  const [audioReady, setAudioReady] = useState(false)
  const [userInteracted, setUserInteracted] = useState(false)

  useEffect(() => {
    const setupAudio = async () => {
      if (!audioRef.current) return

      try {
        // Get PUBLIC URL (since bucket is public, no need for signed URL)
        const { data: urlData } = supabase
          .storage
          .from('app-assets')
          .getPublicUrl('auth-background-music.mp3')

        if (urlData?.publicUrl) {
          console.log('Loading background music from:', urlData.publicUrl)
          
          audioRef.current.src = urlData.publicUrl
          audioRef.current.loop = true // Loop the background music
          audioRef.current.volume = 0.3 // 30% volume
          
          // Wait for audio to be ready
          audioRef.current.addEventListener('canplaythrough', () => {
            console.log('Background music ready to play')
            setAudioReady(true)
          })

          // Load the audio
          audioRef.current.load()
        } else {
          console.error('Failed to get public URL for background music')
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

  // Try to play when audio is ready and user has interacted
  useEffect(() => {
    if (audioReady && audioRef.current) {
      // Attempt autoplay
      audioRef.current.play()
        .then(() => {
          console.log('Background music started')
        })
        .catch(error => {
          console.log('Autoplay prevented by browser. Music will play after user interaction.')
          // Set up click listener to start music on any user interaction
          const startMusic = () => {
            if (audioRef.current && audioRef.current.paused) {
              audioRef.current.play()
                .then(() => {
                  console.log('Background music started after user interaction')
                  setUserInteracted(true)
                })
                .catch(err => console.error('Failed to play music:', err))
            }
            // Remove listener after first interaction
            document.removeEventListener('click', startMusic)
          }
          
          document.addEventListener('click', startMusic)
        })
    }
  }, [audioReady])

  return (
    <>
      {/* Hidden audio element */}
      <audio 
        ref={audioRef}
        preload="auto"
        style={{ display: 'none' }}
      />
      
      {/* Optional: Show a small indicator that music is available */}
      {audioReady && !userInteracted && (
        <div className="fixed bottom-4 right-4 z-50 bg-primary text-dark px-3 py-2 rounded-full text-xs animate-pulse">
          🎵 Click anywhere to start music
        </div>
      )}
    </>
  )
}

export default AuthAudioManager