// filepath: src/pages/Home.jsx

import { useEffect, useState } from 'react'
import Tabs from '../components/ui/Tabs'
import SongsTab from '../components/songs/SongsTab'
import AlbumsTab from '../components/albums/AlbumsTab'
import MainLayout from '../components/layout/MainLayout'
import { useAuth } from '../hooks/useAuth'

function Home() {
  const { user } = useAuth()

  // Get display name from user metadata, fallback to email username
  const displayName = user?.user_metadata?.display_name || user?.email?.split('@')[0] || 'Friend'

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
          Welcome back, {displayName}! 😊
        </h2>
        <p className="text-gray-400">
          Browse MMM's library below. Use the tabs to switch between songs and albums.
        </p>
      </div>

      {/* TAB NAVIGATION */}
      <Tabs tabs={tabs} defaultTab="songs" />
    </MainLayout>
  )
}

export default Home