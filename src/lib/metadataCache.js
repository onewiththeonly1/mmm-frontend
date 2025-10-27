// filepath: src/lib/metadataCache.js

const DB_NAME = 'MusicAppCache'
const DB_VERSION = 1
const SONGS_STORE = 'songs'
const ALBUMS_STORE = 'albums'
const CACHE_DURATION = 24 * 60 * 60 * 1000 // 24 hours

/**
 * Initialize IndexedDB
 */
function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result)
    
    request.onupgradeneeded = (event) => {
      const db = event.target.result
      
      if (!db.objectStoreNames.contains(SONGS_STORE)) {
        db.createObjectStore(SONGS_STORE, { keyPath: 'id' })
      }
      
      if (!db.objectStoreNames.contains(ALBUMS_STORE)) {
        db.createObjectStore(ALBUMS_STORE, { keyPath: 'id' })
      }
    }
  })
}

/**
 * Cache songs data
 */
export async function cacheSongs(songs) {
  try {
    const db = await openDB()
    const tx = db.transaction(SONGS_STORE, 'readwrite')
    const store = tx.objectStore(SONGS_STORE)
    
    const timestamp = Date.now()
    for (const song of songs) {
      store.put({ ...song, _cached: timestamp })
    }
    
    return new Promise((resolve, reject) => {
      tx.oncomplete = () => {
        console.log(`Cached ${songs.length} songs`)
        resolve()
      }
      tx.onerror = () => reject(tx.error)
    })
  } catch (error) {
    console.error('Error caching songs:', error)
  }
}

/**
 * Get cached songs
 */
export async function getCachedSongs() {
  try {
    const db = await openDB()
    const tx = db.transaction(SONGS_STORE, 'readonly')
    const store = tx.objectStore(SONGS_STORE)
    
    const songs = await new Promise((resolve, reject) => {
      const request = store.getAll()
      request.onsuccess = () => resolve(request.result || [])
      request.onerror = () => reject(request.error)
    })
    
    const now = Date.now()
    
    // Filter out expired cache
    const validSongs = songs.filter(song => 
      song._cached && (now - song._cached) < CACHE_DURATION
    )
    
    if (validSongs.length > 0) {
      console.log(`Retrieved ${validSongs.length} cached songs`)
      return validSongs
    }
    
    return null
  } catch (error) {
    console.error('Error getting cached songs:', error)
    return null
  }
}

/**
 * Cache albums data
 */
export async function cacheAlbums(albums) {
  try {
    const db = await openDB()
    const tx = db.transaction(ALBUMS_STORE, 'readwrite')
    const store = tx.objectStore(ALBUMS_STORE)
    
    const timestamp = Date.now()
    for (const album of albums) {
      store.put({ ...album, _cached: timestamp })
    }
    
    return new Promise((resolve, reject) => {
      tx.oncomplete = () => {
        console.log(`Cached ${albums.length} albums`)
        resolve()
      }
      tx.onerror = () => reject(tx.error)
    })
  } catch (error) {
    console.error('Error caching albums:', error)
  }
}

/**
 * Get cached albums
 */
export async function getCachedAlbums() {
  try {
    const db = await openDB()
    const tx = db.transaction(ALBUMS_STORE, 'readonly')
    const store = tx.objectStore(ALBUMS_STORE)
    
    const albums = await new Promise((resolve, reject) => {
      const request = store.getAll()
      request.onsuccess = () => resolve(request.result || [])
      request.onerror = () => reject(request.error)
    })
    
    const now = Date.now()
    
    const validAlbums = albums.filter(album => 
      album._cached && (now - album._cached) < CACHE_DURATION
    )
    
    if (validAlbums.length > 0) {
      console.log(`Retrieved ${validAlbums.length} cached albums`)
      return validAlbums
    }
    
    return null
  } catch (error) {
    console.error('Error getting cached albums:', error)
    return null
  }
}