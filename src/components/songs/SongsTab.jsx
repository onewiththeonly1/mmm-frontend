// filepath: src/components/songs/SongsTab.jsx

import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../hooks/useAuth'
import SongCard from './SongCard'
import Dropdown from '../ui/Dropdown'

function SongsTab() {
  const { user } = useAuth()

  const [songs, setSongs] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [sortBy, setSortBy] = useState('title')
  const [filterBy, setFilterBy] = useState('all')
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)

  const ITEMS_PER_PAGE = 20

  const sortOptions = [
    { value: 'title', label: 'Name (A-Z)' },
    { value: 'title_desc', label: 'Name (Z-A)' },
    { value: 'release_date', label: 'Release Date (Newest)' },
    { value: 'release_date_asc', label: 'Release Date (Oldest)' },
    { value: 'artist', label: 'Artist (A-Z)' },
    { value: 'language', label: 'Language' },
  ]

  const filterOptions = [
    { value: 'all', label: 'All Songs' },
    { value: 'favorites', label: 'Favorites Only' },
    { value: 'english', label: 'English' },
    { value: 'hindi', label: 'Hindi' },
  ]

  const fetchSongs = useCallback(async () => {
    // Try to get cached data first
    if (page === 1 && filterBy === 'all') {
      const { getCachedSongs } = await import('../../lib/metadataCache')
      const cached = await getCachedSongs()
      
      if (cached && cached.length > 0) {
        console.log('Using cached songs data')
        setSongs(cached)
        setLoading(false)
      }
    }

    try {
      if (page === 1) {
        setLoading(true)
      } else {
        setLoadingMore(true)
      }

      let query = supabase
        .from('songs')
        .select(`
          id,
          title,
          duration,
          track_number,
          audio_url,
          artist:artists(id, name),
          album:albums(id, title, album_art_url)
        `)

      if (filterBy === 'favorites' && user) {
        const { data: favorites } = await supabase
          .from('user_favorites')
          .select('song_id')
          .eq('user_id', user.id)
          .not('song_id', 'is', null)

        const favoritedIds = favorites?.map(f => f.song_id) || []
        
        if (favoritedIds.length === 0) {
          setSongs([])
          setHasMore(false)
          setLoading(false)
          setLoadingMore(false)
          return
        }

        query = query.in('id', favoritedIds)
      }

      if (filterBy !== 'all' && filterBy !== 'favorites') {
        query = query.ilike('language', filterBy)
      }

      switch (sortBy) {
        case 'title':
          query = query.order('title', { ascending: true })
          break
        case 'title_desc':
          query = query.order('title', { ascending: false })
          break
        case 'artist':
          query = query.order('title', { ascending: true })
          break
        case 'language':
          query = query.order('language', { ascending: true })
          break
        default:
          query = query.order('title', { ascending: true })
      }

      const from = (page - 1) * ITEMS_PER_PAGE
      const to = from + ITEMS_PER_PAGE - 1
      query = query.range(from, to)

      const { data, error } = await query

      if (error) throw error

      let songsWithFavorites = data || []
      if (user && songsWithFavorites.length > 0) {
        const songIds = songsWithFavorites.map(s => s.id)
        
        const { data: userFavorites } = await supabase
          .from('user_favorites')
          .select('song_id')
          .eq('user_id', user.id)
          .in('song_id', songIds)
        
        const favoritedIds = new Set(userFavorites?.map(f => f.song_id) || [])
        
        songsWithFavorites = songsWithFavorites.map(song => ({
          ...song,
          is_favorited: favoritedIds.has(song.id)
        }))
      }

      if (page === 1 && songsWithFavorites.length > 0) {
        const { cacheSongs } = await import('../../lib/metadataCache')
        cacheSongs(songsWithFavorites)
      }

      if (page === 1) {
        setSongs(songsWithFavorites)
      } else {
        setSongs(prev => [...prev, ...songsWithFavorites])
      }

      setHasMore(data && data.length === ITEMS_PER_PAGE)

    } catch (error) {
      console.error('Error fetching songs:', error)
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }, [sortBy, filterBy, page, user, refreshKey])

  useEffect(() => {
    fetchSongs()
  }, [fetchSongs])

  const loadMore = () => {
    setPage(prev => prev + 1)
  }

  const handleSortChange = (value) => {
    setSortBy(value)
    setPage(1)
  }

  const handleFilterChange = (value) => {
    setFilterBy(value)
    setPage(1)
  }

  const handleFavoriteToggle = () => {
    setRefreshKey(prev => prev + 1)
    setPage(1)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Dropdown
            label="Sort by"
            options={sortOptions}
            value={sortBy}
            onChange={handleSortChange}
          />

          <Dropdown
            label="Filter"
            options={filterOptions}
            value={filterBy}
            onChange={handleFilterChange}
          />
        </div>

        {!loading && (
          <div className="text-sm text-gray-400">
            {songs.length} {songs.length === 1 ? 'song' : 'songs'}
          </div>
        )}
      </div>

      {loading ? (
        <div className="space-y-1">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="flex items-center gap-3 p-3 animate-pulse">
              <div className="w-12 h-12 bg-gray-800 rounded" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-800 rounded w-3/4" />
                <div className="h-3 bg-gray-800 rounded w-1/2" />
              </div>
              <div className="flex gap-2">
                <div className="w-8 h-8 bg-gray-800 rounded-full" />
                <div className="w-8 h-8 bg-gray-800 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      ) : songs.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🎵</div>
          <h3 className="text-xl font-semibold text-white mb-2">No songs found</h3>
          <p className="text-gray-400">
            {filterBy === 'favorites' 
              ? "You haven't favorited any songs yet" 
              : 'Try changing your filters or add some songs to your library'}
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-1">
            {songs.map((song, index) => (
              <SongCard
                key={song.id}
                song={song}
                queue={songs}
                queueIndex={index}
              />
            ))}
          </div>

          {hasMore && (
            <div className="text-center mt-8">
              <button
                onClick={loadMore}
                disabled={loadingMore}
                className="px-6 py-3 bg-dark-elevated hover:bg-gray-800 
                           text-white rounded-lg transition-colors
                           disabled:opacity-50 disabled:cursor-not-allowed
                           flex items-center gap-2 mx-auto"
              >
                {loadingMore ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary" />
                    <span>Loading...</span>
                  </>
                ) : (
                  'Load More'
                )}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default SongsTab