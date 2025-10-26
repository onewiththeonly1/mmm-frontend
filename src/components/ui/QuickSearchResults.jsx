// src/components/ui/QuickSearchResults.jsx
// Dropdown showing top 5 results while typing in search bar
// Optional enhancement for better UX

import { useNavigate } from 'react-router-dom'
import { FaMusic, FaCompactDisc, FaMicrophone } from 'react-icons/fa'

/**
 * QuickSearchResults Component
 * 
 * Shows a dropdown with top results for each category
 * Appears below search bar while typing
 * 
 * @param {Object} results - Search results
 * @param {Function} onSelect - Callback when result is clicked
 */
function QuickSearchResults({ results, onSelect }) {
  const navigate = useNavigate()

  const hasResults = results.songs.length > 0 || results.albums.length > 0 || results.artists.length > 0

  if (!hasResults) return null

  return (
    <div className="absolute top-full left-0 right-0 mt-2 bg-dark-elevated border border-gray-800 rounded-lg shadow-2xl overflow-hidden z-50">
      
      {/* Top Songs */}
      {results.songs.length > 0 && (
        <div className="border-b border-gray-800">
          <div className="px-4 py-2 bg-gray-900">
            <p className="text-xs text-gray-500 uppercase font-semibold flex items-center gap-2">
              <FaMusic size={12} />
              Songs
            </p>
          </div>
          {results.songs.slice(0, 3).map(song => (
            <button
              key={song.id}
              onClick={() => onSelect(song, 'song')}
              className="w-full px-4 py-3 hover:bg-gray-800 transition-colors text-left flex items-center gap-3"
            >
              <div className="w-10 h-10 bg-gray-700 rounded flex-shrink-0 flex items-center justify-center">
                {song.album?.album_art_url ? (
                  <img src={song.album.album_art_url} alt="" className="w-full h-full object-cover rounded" />
                ) : (
                  '🎵'
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-white truncate">{song.title}</div>
                <div className="text-xs text-gray-400 truncate">{song.artist_name}</div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Top Albums */}
      {results.albums.length > 0 && (
        <div className="border-b border-gray-800">
          <div className="px-4 py-2 bg-gray-900">
            <p className="text-xs text-gray-500 uppercase font-semibold flex items-center gap-2">
              <FaCompactDisc size={12} />
              Albums
            </p>
          </div>
          {results.albums.slice(0, 3).map(album => (
            <button
              key={album.id}
              onClick={() => onSelect(album, 'album')}
              className="w-full px-4 py-3 hover:bg-gray-800 transition-colors text-left flex items-center gap-3"
            >
              <div className="w-10 h-10 bg-gray-700 rounded flex-shrink-0 flex items-center justify-center">
                {album.album_art_url ? (
                  <img src={album.album_art_url} alt="" className="w-full h-full object-cover rounded" />
                ) : (
                  '💿'
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-white truncate">{album.title}</div>
                <div className="text-xs text-gray-400 truncate">{album.artist?.name}</div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* TopArtists */}
{results.artists.length > 0 && (
<div>
<div className="px-4 py-2 bg-gray-900">
<p className="text-xs text-gray-500 uppercase font-semibold flex items-center gap-2">
<FaMicrophone size={12} />
Artists
</p>
</div>
{results.artists.slice(0, 3).map(artist => (
<button
key={artist.id}
onClick={() => onSelect(artist, 'artist')}
className="w-full px-4 py-3 hover:bg-gray-800 transition-colors text-left flex items-center gap-3"
>
<div className="w-10 h-10 bg-gray-700 rounded-full flex-shrink-0 flex items-center justify-center">
{artist.image_url ? (
<img src={artist.image_url} alt="" className="w-full h-full object-cover rounded-full" />
) : (
'🎤'
)}
</div>
<div className="flex-1 min-w-0">
<div className="text-sm font-medium text-white truncate">{artist.name}</div>
<div className="text-xs text-gray-400">Artist</div>
</div>
</button>
))}
</div>
)}
{/* View All Results Link */}
  <button
    onClick={() => navigate(`/search?q=${encodeURIComponent(results.query)}`)}
    className="w-full px-4 py-3 bg-gray-900 hover:bg-gray-800 transition-colors text-center text-sm text-primary font-semibold"
  >
    View All Results →
  </button>
</div>
)
}
export default QuickSearchResults