// src/components/albums/AlbumsTab.jsx
// Main Albums tab component with New Releases section

import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabaseClient'
import AlbumCard from './AlbumCard'

/**
 * AlbumsTab Component
 * 
 * Displays albums in two sections:
 * 1. New Releases - Horizontal scrolling carousel at the top
 * 2. All Albums - Vertical list of expandable album cards
 */
function AlbumsTab() {
  // State
  const [newReleases, setNewReleases] = useState([])
  const [albums, setAlbums] = useState([])
  const [loading, setLoading] = useState(true)

  /**
   * Fetch albums on component mount
   */
  useEffect(() => {
    fetchAlbums()
  }, [])

  /**
   * Fetch all albums with their songs
   */
  const fetchAlbums = async () => {
    try {
      setLoading(true)

      // Fetch albums with related data
      const { data: albumsData, error: albumsError } = await supabase
        .from('albums')
        .select(`
          *,
          artist:artists(id, name),
          songs(
            *,
            artist:artists(name)
          )
        `)
        .order('release_date', { ascending: false })

      if (albumsError) throw albumsError

      // Separate new releases (last 3 months) from all albums
      const threeMonthsAgo = new Date()
      threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3)

      const newReleasesData = albumsData.filter(album => {
        if (!album.release_date) return false
        return new Date(album.release_date) >= threeMonthsAgo
      }).slice(0, 10) // Limit to 10 new releases

      setNewReleases(newReleasesData)
      setAlbums(albumsData || [])

    } catch (error) {
      console.error('Error fetching albums:', error)
    } finally {
      setLoading(false)
    }
  }

  // LOADING STATE
  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
        <p className="text-gray-400">Loading albums...</p>
      </div>
    )
  }

  // EMPTY STATE
  if (albums.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">💿</div>
        <h3 className="text-xl font-semibold text-white mb-2">No albums found</h3>
        <p className="text-gray-400">Add some albums to get started</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* NEW RELEASES SECTION */}
      {newReleases.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-white mb-4">
            New Releases
          </h2>
          
          {/* Horizontal scrolling container */}
<div className="overflow-x-auto scrollbar-thin pb-4 -mx-6 px-6">
  <div className="flex gap-4">
    {newReleases.map(album => (
      <AlbumCard
        key={album.id}
        album={album}
        isNewRelease={true}
      />
    ))}
  </div>
</div>
        </div>
      )}

      {/* ALL ALBUMS SECTION */}
      <div>
        <h2 className="text-2xl font-bold text-white mb-4">
          All Albums
        </h2>

        <div className="space-y-4">
          {albums.map(album => (
            <AlbumCard
              key={album.id}
              album={album}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export default AlbumsTab