// src/pages/ArtistDetail.jsx
// Artist detail page with layout

import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import AlbumCard from '../components/albums/AlbumCard'
import SongCard from '../components/songs/SongCard'
import MainLayout from '../components/layout/MainLayout'

function ArtistDetail() {
  const { artistId } = useParams()
  const [artist, setArtist] = useState(null)
  const [albums, setAlbums] = useState([])
  const [songs, setSongs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchArtistData() {
      try {
        const { data: artistData } = await supabase
          .from('artists')
          .select('*')
          .eq('id', artistId)
          .single()

        const { data: albumsData } = await supabase
          .from('albums')
          .select(`
            *,
            artist:artists(name),
            songs:songs(*)
          `)
          .eq('artist_id', artistId)
          .order('release_date', { ascending: false })

        const { data: songsData } = await supabase
          .from('songs')
          .select(`
            *,
            artist:artists(name),
            album:albums(title, album_art_url)
          `)
          .eq('artist_id', artistId)
          .order('title')

        setArtist(artistData)
        setAlbums(albumsData || [])
        setSongs(songsData || [])
      } catch (error) {
        console.error('Error fetching artist:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchArtistData()
  }, [artistId])

  if (loading) {
    return (
      <MainLayout>
        <div className="text-center py-20">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto" />
        </div>
      </MainLayout>
    )
  }

  if (!artist) {
    return (
      <MainLayout>
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold text-white">Artist not found</h2>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      {/* Artist Header */}
      <div className="flex items-center gap-6 mb-12">
        <div className="w-48 h-48 rounded-full bg-gradient-to-br from-primary to-green-700 flex items-center justify-center text-6xl flex-shrink-0">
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
        <div>
          <p className="text-sm text-gray-400 mb-2">ARTIST</p>
          <h1 className="text-6xl font-bold text-white mb-4">{artist.name}</h1>
          <div className="flex items-center gap-4 text-sm text-gray-400">
            <span>{albums.length} albums</span>
            <span>•</span>
            <span>{songs.length} songs</span>
          </div>
        </div>
      </div>

      {/* Albums Section */}
      {albums.length > 0 && (
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-white mb-4">Albums</h2>
          <div className="space-y-4">
            {albums.map(album => (
              <AlbumCard key={album.id} album={album} />
            ))}
          </div>
        </section>
      )}

      {/* All Songs Section */}
      {songs.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold text-white mb-4">All Songs</h2>
          <div className="bg-dark-elevated rounded-xl p-4">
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
          </div>
        </section>
      )}
    </MainLayout>
  )
}

export default ArtistDetail