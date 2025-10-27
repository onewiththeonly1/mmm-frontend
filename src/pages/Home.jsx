// src/pages/Home.jsx
// Home page with tabs (now using MainLayout)

import Tabs from '../components/ui/Tabs'
import SongsTab from '../components/songs/SongsTab'
import AlbumsTab from '../components/albums/AlbumsTab'
import MainLayout from '../components/layout/MainLayout'
import { useAuth } from '../hooks/useAuth'

import { useEffect, useState } from 'react'

// Add this hook at the top of the Home component
function usePreloadData() {
  const [isReady, setIsReady] = useState(false)
  
  useEffect(() => {
    async function preload() {
      // Parallel fetch: songs, albums, and favorites
      const { supabase } = await import('../lib/supabaseClient')
      const { user } = useAuth()
      
      const promises = [
        // Preload first page of songs
        supabase.from('songs')
          .select('id, title, duration, artist:artists(name), album:albums(title, album_art_url)')
          .order('title')
          .range(0, 19),
        
        // Preload albums
        supabase.from('albums')
          .select('id, title, album_art_url, artist:artists(name)')
          .order('release_date', { ascending: false })
          .limit(10),
        
        // Preload user favorites if logged in
        user ? supabase.from('user_favorites')
          .select('song_id, album_id')
          .eq('user_id', user.id)
          : Promise.resolve(null)
      ]
      
      await Promise.all(promises)
      setIsReady(true)
      console.log('Preload complete')
    }
    
    preload()
  }, [])
  
  return isReady
}

function Home() {
  const { user } = useAuth()

  const tabs = [
    {
      id: 'songs',
      label: 'Songs',
      content: <SongsTab />
    },
    {
      id: 'albums',
      label: 'Albums',
      content: <AlbumsTab />
    }
  ]

  return (
    <MainLayout>
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-primary/20 to-transparent 
                      rounded-xl p-6 mb-8 border border-primary/30">
        <h2 className="text-2xl font-bold text-white mb-2">
          Welcome back, {user?.email?.split('@')[0]}! 👋
        </h2>
        <p className="text-gray-400">
          Browse your music library below. Use the tabs to switch between songs and albums.
        </p>
      </div>

      {/* TAB NAVIGATION */}
      <Tabs tabs={tabs} defaultTab="songs" />
    </MainLayout>
  )
}

export default Home