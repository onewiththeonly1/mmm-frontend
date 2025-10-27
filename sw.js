// filepath: public/sw.js

const CACHE_NAME = 'music-app-v1'
const AUDIO_CACHE = 'music-app-audio-v1'
const IMAGE_CACHE = 'music-app-images-v1'

// Cache audio files for 7 days
const AUDIO_CACHE_TIME = 7 * 24 * 60 * 60 * 1000

self.addEventListener('install', (event) => {
  console.log('Service Worker: Installing...')
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activating...')
  event.waitUntil(clients.claim())
})

/**
 * Extract base path from Supabase signed URL
 * Example: /storage/v1/object/sign/song-audio/path/file.mp3?token=...
 * Returns: /storage/v1/object/sign/song-audio/path/file.mp3
 */
function getBaseAudioPath(url) {
  try {
    const urlObj = new URL(url)
    // Remove query params to get stable cache key
    return urlObj.origin + urlObj.pathname
  } catch (e) {
    return url
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)

  // Only cache GET requests
  if (request.method !== 'GET') {
    return
  }

  // Cache audio files from Supabase Storage (signed URLs)
  if (url.pathname.includes('/storage/v1/object/sign/song-audio/')) {
    event.respondWith(
      caches.open(AUDIO_CACHE).then(async (cache) => {
        // Use base path (without query params) as cache key
        const basePath = getBaseAudioPath(request.url)
        const cacheRequest = new Request(basePath)
        
        const cached = await cache.match(cacheRequest)
        
        // Return cached if exists and not expired
        if (cached) {
          const cachedDate = new Date(cached.headers.get('date'))
          const now = new Date()
          
          if (now - cachedDate < AUDIO_CACHE_TIME) {
            console.log('Service Worker: Returning cached audio:', basePath)
            return cached
          }
        }
        
        // Fetch and cache
        try {
          const response = await fetch(request)
          if (response.ok && response.status === 200) {
            // Cache with base path key (without query params)
            cache.put(cacheRequest, response.clone())
            console.log('Service Worker: Cached audio:', basePath)
          }
          return response
        } catch (error) {
          // Return cached even if expired if network fails
          if (cached) {
            console.log('Service Worker: Network failed, using expired cache')
            return cached
          }
          throw error
        }
      })
    )
    return
  }

  // Cache images
  if (url.pathname.includes('/storage/v1/object/public/album-art/')) {
    event.respondWith(
      caches.open(IMAGE_CACHE).then(async (cache) => {
        const cached = await cache.match(request)
        if (cached) {
          console.log('Service Worker: Returning cached image')
          return cached
        }
        
        const response = await fetch(request)
        if (response.ok) {
          cache.put(request, response.clone())
          console.log('Service Worker: Cached image')
        }
        return response
      })
    )
    return
  }
})