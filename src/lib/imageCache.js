// src/lib/imageCache.js
// Client-side image caching utilities

/**
 * Preload image and cache it
 */
export function preloadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(url)
    img.onerror = reject
    img.src = url
  })
}

/**
 * Preload multiple images
 */
export async function preloadImages(urls) {
  const promises = urls.map(url => preloadImage(url).catch(err => {
    console.warn('Failed to preload image:', url)
    return null
  }))
  
  return Promise.all(promises)
}

/**
 * Get optimized image URL with query params for caching
 */
export function getOptimizedImageUrl(url, width = 300) {
  if (!url) return null
  
  // Supabase storage URLs can be cached aggressively
  // Add query param to signal browser caching is OK
  return `${url}?w=${width}&cache=true`
}