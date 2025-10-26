// src/components/ui/FavoriteButton.jsx
// Enhanced with optimistic UI updates and better error handling

import { useState } from 'react'
import { FaHeart, FaRegHeart } from 'react-icons/fa'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../hooks/useAuth'

/**
 * FavoriteButton Component
 * 
 * Features:
 * - Optimistic UI updates (instant visual feedback)
 * - Automatic rollback on error
 * - Callback for parent components to refresh data
 */
function FavoriteButton({ itemId, itemType, initialIsFavorited = false, onToggle }) {
  const { user } = useAuth()
  const [isFavorited, setIsFavorited] = useState(initialIsFavorited)
  const [loading, setLoading] = useState(false)

  /**
   * Toggle favorite status with optimistic update
   */
  const handleToggle = async (e) => {
    e.stopPropagation()

    if (!user) {
      console.warn('User not authenticated')
      return
    }

    // OPTIMISTIC UPDATE - update UI immediately
    const previousState = isFavorited
    setIsFavorited(!isFavorited)
    setLoading(true)

    try {
      if (previousState) {
        // REMOVE from favorites
        const { error } = await supabase
          .from('user_favorites')
          .delete()
          .eq('user_id', user.id)
          .eq(itemType === 'song' ? 'song_id' : 'album_id', itemId)

        if (error) throw error

        console.log(`Removed ${itemType} ${itemId} from favorites`)
      } else {
        // ADD to favorites
        const { error } = await supabase
          .from('user_favorites')
          .insert({
            user_id: user.id,
            [itemType === 'song' ? 'song_id' : 'album_id']: itemId,
          })

        if (error) throw error

        console.log(`Added ${itemType} ${itemId} to favorites`)
      }

      // Call parent callback to refresh data if provided
      if (onToggle) {
        onToggle(!previousState)
      }
      
    } catch (error) {
      console.error('Error toggling favorite:', error)
      
      // ROLLBACK - revert to previous state on error
      setIsFavorited(previousState)
      
      // Show error to user
      alert(`Failed to ${previousState ? 'remove from' : 'add to'} favorites. Please try again.`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      className={`
        p-2 rounded-full transition-all duration-200
        ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110 active:scale-95'}
        ${isFavorited 
          ? 'text-primary hover:text-green-400' 
          : 'text-gray-400 hover:text-white'
        }
      `}
      aria-label={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
      title={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
    >
      {loading ? (
        // Loading spinner
        <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : isFavorited ? (
        <FaHeart size={20} />
      ) : (
        <FaRegHeart size={20} />
      )}
    </button>
  )
}

export default FavoriteButton