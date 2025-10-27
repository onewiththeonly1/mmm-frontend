// src/hooks/useSearch.js
// Custom hook for debounced search functionality
// Delays API calls until user stops typing for 300ms

import { supabase } from '../lib/supabaseClient'
import { useState, useEffect, useCallback, useRef } from 'react'


/**
 * useSearch Hook
 * 
 * Provides debounced search functionality with loading states
 * 
 * @param {number} delay - Debounce delay in milliseconds (default: 300)
 * @returns {Object} Search state and functions
 */
export function useSearch(delay = 300) {
  // Search query from user input
  const [query, setQuery] = useState('')
  
  // Debounced query (what actually triggers the search)
  const [debouncedQuery, setDebouncedQuery] = useState('')
  
  // Search results grouped by type
  const [results, setResults] = useState({
    songs: [],
    albums: [],
    artists: []
  })
  
  // Loading and error states
  const [isSearching, setIsSearching] = useState(false)
  const [error, setError] = useState(null)

  /**
   * Debounce effect
   * Updates debouncedQuery after user stops typing for {delay}ms
   */
  useEffect(() => {
    // Don't debounce empty queries
    if (!query || query.trim().length === 0) {
      setDebouncedQuery('')
      setResults({ songs: [], albums: [], artists: [] })
      return
    }

    // Set up debounce timer
    const timer = setTimeout(() => {
      setDebouncedQuery(query)
    }, delay)

    // Cleanup: cancel timer if query changes before delay expires
    return () => clearTimeout(timer)
  }, [query, delay])

  /**
   * Search function
   * Calls Supabase RPC function and fetches related data
   */
  const abortControllerRef = useRef(null)

  const performSearch = useCallback(async (searchQuery) => {
    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    
    if (!searchQuery || searchQuery.trim().length === 0) {
      setResults({ songs: [], albums: [], artists: [] })
      return
    }

    setIsSearching(true)
    setError(null)
    
    abortControllerRef.current = new AbortController()

    try {
      // SEARCH SONGS (using full-text search RPC function)
      const { data: songs, error: songsError } = await supabase
      .rpc('search_songs', { query_text: searchQuery })
      .limit(3) // CRITICAL: Limit search results

      if (songsError) throw songsError

      // SEARCH ALBUMS (by title)
      const { data: albums, error: albumsError } = await supabase
        .from('albums')
        .select(`
          *,
          artist:artists(id, name),
          songs:songs(count)
        `)
        .ilike('title', `%${searchQuery}%`)
        .limit(2)

      if (albumsError) throw albumsError

      // SEARCH ARTISTS (by name)
      const { data: artists, error: artistsError } = await supabase
        .from('artists')
        .select(`
          *,
          albums:albums(count),
          songs:songs(count)
        `)
        .ilike('name', `%${searchQuery}%`)
        .limit(20)

      if (artistsError) throw artistsError

      // Update results
      setResults({
        songs: songs || [],
        albums: albums || [],
        artists: artists || []
      })

    } catch (err) {
      console.error('Search error:', err)
      setError(err.message)
      setResults({ songs: [], albums: [], artists: [] })
    } finally {
      setIsSearching(false)
    }
  }, [])

  /**
   * Effect to perform search when debouncedQuery changes
   */
  useEffect(() => {
    performSearch(debouncedQuery)
  }, [debouncedQuery, performSearch])

  /**
   * Clear search and results
   */
  const clearSearch = useCallback(() => {
    setQuery('')
    setDebouncedQuery('')
    setResults({ songs: [], albums: [], artists: [] })
    setError(null)
  }, [])

  return {
    // State
    query,              // Current input value
    results,            // Search results { songs, albums, artists }
    isSearching,        // Is search in progress?
    error,              // Error message if search failed
    hasResults: results.songs.length > 0 || results.albums.length > 0 || results.artists.length > 0,
    
    // Functions
    setQuery,           // Update search query
    clearSearch,        // Clear everything
  }
}