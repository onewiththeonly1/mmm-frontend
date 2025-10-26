// src/pages/SearchResults.jsx
// Search results page with proper scrolling and separators

import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useSearch } from '../hooks/useSearch'
import SongCard from '../components/songs/SongCard'
import AlbumCard from '../components/albums/AlbumCard'
import MainLayout from '../components/layout/MainLayout'

function SearchResults() {
  const [searchParams] = useSearchParams()
  const searchQuery = searchParams.get('q') || ''

  const {
    query,
    setQuery,
    results,
    isSearching,
    hasResults,
    error
  } = useSearch()

  useEffect(() => {
    if (searchQuery && searchQuery !== query) {
      setQuery(searchQuery)
    }
  }, [searchQuery, query, setQuery])

  const highlightMatch = (text, query) => {
    if (!text || !query) return text

    const regex = new RegExp(`(${query})`, 'gi')
    const parts = text.split(regex)

    return (
      <span>
        {parts.map((part, index) =>
          regex.test(part) ? (
            <mark key={index} className="bg-primary/30 text-primary font-semibold">
              {part}
            </mark>
          ) : (
            <span key={index}>{part}</span>
          )
        )}
      </span>
    )
  }

  // LOADING STATE
  if (isSearching && !hasResults) {
    return (
      <MainLayout>
        <div className="text-center py-20">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-gray-400">Searching for "{query}"...</p>
        </div>
      </MainLayout>
    )
  }

  // ERROR STATE
  if (error) {
    return (
      <MainLayout>
        <div className="text-center py-20">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-white mb-2">Search Error</h2>
          <p className="text-gray-400">{error}</p>
        </div>
      </MainLayout>
    )
  }

  // NO RESULTS STATE
  if (!isSearching && query && !hasResults) {
    return (
      <MainLayout>
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🔍</div>
          <h2 className="text-2xl font-bold text-white mb-2">No results found</h2>
          <p className="text-gray-400">
            No songs, albums, or artists match "{query}"
          </p>
          <p className="text-gray-500 text-sm mt-2">
            Try different keywords or check your spelling
          </p>
        </div>
      </MainLayout>
    )
  }

  // EMPTY STATE
  if (!query) {
    return (
      <MainLayout>
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🎵</div>
          <h2 className="text-2xl font-bold text-white mb-2">Search Your Library</h2>
          <p className="text-gray-400">
            Find songs, albums, artists, or search by lyrics
          </p>
        </div>
      </MainLayout>
    )
  }

  // RESULTS STATE
  return (
    <MainLayout>
      {/* Search header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">
          Search results for "{query}"
        </h1>
        <p className="text-gray-400">
          Found {results.songs.length} songs, {results.albums.length} albums, {results.artists.length} artists
        </p>
      </div>

      {/* SONGS SECTION */}
      {results.songs.length > 0 && (
        <section className="mb-12">
          <div className="flex items-center gap-4 mb-4">
            <h2 className="text-2xl font-bold text-white">Songs</h2>
            <div className="flex-1 h-px bg-gradient-to-r from-primary to-transparent" />
          </div>
          
          <div className="bg-dark-elevated rounded-xl p-4">
            <div className="space-y-1">
              {results.songs.map((song, index) => (
                <div key={song.id} className="group">
                  <SongCard
                    song={song}
                    queue={results.songs}
                    queueIndex={index}
                  />
                  
                  {/* Lyrics snippet */}
                  {song.lyrics && song.lyrics.toLowerCase().includes(query.toLowerCase()) && (
                    <div className="pl-16 pr-4 pb-3 text-xs text-gray-500">
                      <span className="font-semibold text-gray-400">Lyrics: </span>
                      {highlightMatch(
                        song.lyrics.substring(
                          Math.max(0, song.lyrics.toLowerCase().indexOf(query.toLowerCase()) - 50),
                          song.lyrics.toLowerCase().indexOf(query.toLowerCase()) + 100
                        ) + '...',
                        query
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ALBUMS SECTION */}
      {results.albums.length > 0 && (
        <section className="mb-12">
          <div className="flex items-center gap-4 mb-4">
            <h2 className="text-2xl font-bold text-white">Albums</h2>
            <div className="flex-1 h-px bg-gradient-to-r from-primary to-transparent" />
          </div>
          
          <div className="space-y-4">
            {results.albums.map(album => (
              <AlbumCard
                key={album.id}
                album={album}
              />
            ))}
          </div>
        </section>
      )}

      {/* ARTISTS SECTION */}
      {results.artists.length > 0 && (
        <section className="mb-12">
          <div className="flex items-center gap-4 mb-4">
            <h2 className="text-2xl font-bold text-white">Artists</h2>
            <div className="flex-1 h-px bg-gradient-to-r from-primary to-transparent" />
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {results.artists.map(artist => (
              <div
                key={artist.id}
                className="bg-dark-elevated rounded-xl p-6 text-center hover:bg-gray-800 transition-colors cursor-pointer"
              >
                <div className="w-24 h-24 rounded-full bg-gray-700 mx-auto mb-4 flex items-center justify-center text-4xl">
                  {artist.image_url ? (
                    <img
                      src={artist.image_url}
                      alt={artist.name}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    '🎤'
                  )}
                </div>
                
                <h3 className="font-semibold text-white mb-1">
                  {highlightMatch(artist.name, query)}
                </h3>
                
                <p className="text-xs text-gray-500">
                  {artist.albums?.[0]?.count || 0} albums • {artist.songs?.[0]?.count || 0} songs
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

    </MainLayout>
  )
}

export default SearchResults