// src/components/albums/AlbumCard.jsx
// Updated to pass album context to player store

import { useState } from 'react'
import { FaChevronDown, FaChevronUp, FaPlay } from 'react-icons/fa'
import usePlayerStore from '../../store/playerStore'
import FavoriteButton from '../ui/FavoriteButton'
import SongCard from '../songs/SongCard'
import { getOptimizedImageUrl } from '../../lib/imageCache'

function AlbumCard({ album, isNewRelease = false }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const { playSong } = usePlayerStore()

  const handlePlayAlbum = (e) => {
    e.stopPropagation()
    if (album.songs && album.songs.length > 0) {
      // Pass 'album' context and album ID
      playSong(album.songs[0], album.songs, 0, 'album', album.id)
    }
  }

  const toggleExpand = () => {
    setIsExpanded(!isExpanded)
  }

  // Compact mode for new releases
  if (isNewRelease) {
    return (
      <div className="flex-shrink-0 w-48 group">
        <div 
          className="cursor-pointer"
          onClick={toggleExpand}
        >
          <div className="aspect-square bg-gray-800 rounded-lg overflow-hidden mb-3 relative">
            {album.album_art_url ? (
              <img
                src={album.album_art_url}
                alt={album.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-4xl">
                💿
              </div>
            )}

            <div className="absolute inset-0 bg-black bg-opacity-60 
                            flex items-center justify-center
                            opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={handlePlayAlbum}
                className="w-14 h-14 rounded-full bg-primary text-dark 
                           flex items-center justify-center
                           hover:scale-110 transition-transform"
              >
                <FaPlay size={20} className="ml-1" />
              </button>
            </div>

            <div className="absolute top-2 right-2" onClick={(e) => e.stopPropagation()}>
              <FavoriteButton
                itemId={album.id}
                itemType="album"
                initialIsFavorited={album.is_favorited || false}
              />
            </div>
          </div>

          <h4 className="font-semibold text-white truncate mb-1">
            {album.title}
          </h4>
          <p className="text-sm text-gray-400 truncate">
            {album.artist?.name}
          </p>
        </div>
      </div>
    )
  }

  // Full-size mode
  return (
    <div className="bg-dark-elevated rounded-xl overflow-hidden">
      <div 
        className="flex items-center gap-4 p-4 cursor-pointer hover:bg-dark/50 transition-colors"
        onClick={toggleExpand}
      >
        <div className="w-24 h-24 bg-gray-800 rounded-lg overflow-hidden flex-shrink-0 relative group/art">
          {album.album_art_url ? (
          <img 
              src={getOptimizedImageUrl(album.album_art_url, 300)} 
              alt={album.title}
              loading="lazy"
              className="w-full h-full object-cover"
            />

          ) : (
            <div className="w-full h-full flex items-center justify-center text-3xl">
              💿
            </div>
          )}

          <div className="absolute inset-0 bg-black bg-opacity-60 
                          flex items-center justify-center
                          opacity-0 group-hover/art:opacity-100 transition-opacity">
            <button
              onClick={handlePlayAlbum}
              className="w-12 h-12 rounded-full bg-primary text-dark 
                         flex items-center justify-center
                         hover:scale-110 transition-transform"
            >
              <FaPlay size={16} className="ml-1" />
            </button>
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="text-xl font-bold text-white truncate mb-1">
            {album.title}
          </h3>
          <p className="text-sm text-gray-400 truncate mb-2">
            {album.artist?.name}
          </p>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            {album.release_date && (
              <span>{new Date(album.release_date).getFullYear()}</span>
            )}
            {album.songs && (
              <span>{album.songs.length} {album.songs.length === 1 ? 'song' : 'songs'}</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
          <FavoriteButton
            itemId={album.id}
            itemType="album"
            initialIsFavorited={album.is_favorited || false}
          />

          <div className="p-3 text-gray-400">
            {isExpanded ? (
              <FaChevronUp size={16} />
            ) : (
              <FaChevronDown size={16} />
            )}
          </div>
        </div>
      </div>

      {isExpanded && album.songs && (
        <div className="border-t border-gray-800 p-4 bg-dark/30">
          <h4 className="text-sm font-semibold text-gray-400 uppercase mb-3 tracking-wider">
            Tracks
          </h4>
          <div className="space-y-1">
            {album.songs.length > 0 ? (
              album.songs.map((song, index) => (
                <div
                  key={song.id}
                  onClick={() => {
                    // Pass 'album' context when playing from expanded album
                    playSong(
                      {
                        ...song,
                        artist: album.artist,
                        album: { title: album.title, album_art_url: album.album_art_url }
                      },
                      album.songs,
                      index,
                      'album',
                      album.id
                    )
                  }}
                  className="cursor-pointer"
                >
                  <SongCard
                    song={{
                      ...song,
                      artist: album.artist,
                      album: { title: album.title, album_art_url: album.album_art_url }
                    }}
                    queue={album.songs}
                    queueIndex={index}
                    showAlbum={false}
                  />
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-sm py-4 text-center">No songs in this album</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default AlbumCard