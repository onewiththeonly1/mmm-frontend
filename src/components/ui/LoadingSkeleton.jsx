// src/components/ui/LoadingSkeleton.jsx
// Skeleton loading placeholders for better UX

/**
 * LoadingSkeleton Component
 * 
 * Shows animated placeholder while content loads
 * Creates a better user experience than just spinners
 */

/**
 * Song Card Skeleton
 */
export function SongCardSkeleton() {
  return (
    <div className="flex items-center gap-3 p-3 animate-pulse">
      {/* Album art skeleton */}
      <div className="w-12 h-12 bg-gray-800 rounded" />
      
      {/* Info skeleton */}
      <div className="flex-1 space-y-2">
        <div className="h-4 bg-gray-800 rounded w-3/4" />
        <div className="h-3 bg-gray-800 rounded w-1/2" />
      </div>
      
      {/* Action buttons skeleton */}
      <div className="flex gap-2">
        <div className="w-8 h-8 bg-gray-800 rounded-full" />
        <div className="w-8 h-8 bg-gray-800 rounded-full" />
      </div>
    </div>
  )
}

/**
 * Album Card Skeleton
 */
export function AlbumCardSkeleton({ isNewRelease = false }) {
  if (isNewRelease) {
    return (
      <div className="flex-shrink-0 w-48 animate-pulse">
        <div className="aspect-square bg-gray-800 rounded-lg mb-3" />
        <div className="h-4 bg-gray-800 rounded w-3/4 mb-2" />
        <div className="h-3 bg-gray-800 rounded w-1/2" />
      </div>
    )
  }

  return (
    <div className="bg-dark-elevated rounded-xl p-4 animate-pulse">
      <div className="flex items-center gap-4">
        <div className="w-24 h-24 bg-gray-800 rounded-lg" />
        <div className="flex-1 space-y-2">
          <div className="h-5 bg-gray-800 rounded w-2/3" />
          <div className="h-4 bg-gray-800 rounded w-1/2" />
          <div className="h-3 bg-gray-800 rounded w-1/3" />
        </div>
        <div className="flex gap-2">
          <div className="w-10 h-10 bg-gray-800 rounded-full" />
          <div className="w-10 h-10 bg-gray-800 rounded-full" />
        </div>
      </div>
    </div>
  )
}