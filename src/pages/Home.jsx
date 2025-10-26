// src/pages/Home.jsx
// Home page with tabs (now using MainLayout)

import Tabs from '../components/ui/Tabs'
import SongsTab from '../components/songs/SongsTab'
import AlbumsTab from '../components/albums/AlbumsTab'
import MainLayout from '../components/layout/MainLayout'
import { useAuth } from '../hooks/useAuth'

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