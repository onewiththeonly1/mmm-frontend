// src/components/ui/SearchBar.jsx
// Enhanced search bar with dropdown quick results

import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FaSearch, FaTimes } from 'react-icons/fa'
import { useSearch } from '../../hooks/useSearch'
import QuickSearchResults from './QuickSearchResults'
import usePlayerStore from '../../store/playerStore'

/**
 * SearchBar Component (Enhanced)
 * 
 * Features:
 * - Debounced search (300ms delay)
 * - Quick results dropdown while typing
 * - Keyboard shortcuts (Cmd/Ctrl + K)
 * - Click outside to close dropdown
 * - Direct play from dropdown
 */
function SearchBar() {
  const navigate = useNavigate()
  const inputRef = useRef(null)
  const containerRef = useRef(null)
  
  const { playSong } = usePlayerStore()
  const [showDropdown, setShowDropdown] = useState(false)
  
  const { 
    query, 
    setQuery, 
    clearSearch, 
    isSearching,
    results,
    hasResults
  } = useSearch()

  /**
   * Handle form submission (Enter key)
   */
  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (query.trim().length > 0) {
      setShowDropdown(false)
      navigate(`/search?q=${encodeURIComponent(query)}`)
    }
  }

  /**
   * Handle selecting a result from dropdown
   */
  const handleSelectResult = (item, type) => {
    if (type === 'song') {
      // Play the song immediately
      playSong(item, [item], 0, 'search', null)
    } else if (type === 'album') {
      // Navigate to search results filtered to this album
      navigate(`/search?q=${encodeURIComponent(item.title)}`)
    } else if (type === 'artist') {
      // Navigate to search results filtered to this artist
      navigate(`/search?q=${encodeURIComponent(item.name)}`)
    }
    setShowDropdown(false)
  }

  /**
   * Show dropdown when there are results
   */
  useEffect(() => {
    if (hasResults && query.length > 0) {
      setShowDropdown(true)
    } else {
      setShowDropdown(false)
    }
  }, [hasResults, query])

  /**
   * Close dropdown when clicking outside
   */
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setShowDropdown(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  /**
   * Keyboard shortcut: Cmd+K or Ctrl+K to focus search
   */
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
        setShowDropdown(hasResults && query.length > 0)
      }
      
      // Escape to close dropdown
      if (e.key === 'Escape' && showDropdown) {
        setShowDropdown(false)
        inputRef.current?.blur()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [hasResults, query, showDropdown])

  /**
   * Handle clear button click
   */
  const handleClear = () => {
    clearSearch()
    setShowDropdown(false)
    inputRef.current?.focus()
  }

  return (
    <div ref={containerRef} className="relative w-full max-w-xl">
      <form onSubmit={handleSubmit}>
        {/* Search input */}
        <div className="relative">
          {/* Search icon (left) */}
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
            {isSearching ? (
              <div className="w-5 h-5 border-2 border-gray-500 border-t-transparent rounded-full animate-spin" />
            ) : (
              <FaSearch size={18} />
            )}
          </div>

          {/* Input field */}
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setShowDropdown(hasResults && query.length > 0)}
            placeholder="Search songs, albums, artists, lyrics... (⌘K)"
            className="w-full px-4 py-2.5 pl-11 pr-10 
                       bg-dark rounded-full 
                       text-white placeholder-gray-500
                       border border-gray-800 
                       focus:border-primary focus:outline-none 
                       transition-colors"
            autoComplete="off"
          />

          {/* Clear button (right) */}
          {query.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-3 top-1/2 -translate-y-1/2 
                         text-gray-500 hover:text-white transition-colors
                         p-1 rounded-full hover:bg-gray-800"
              aria-label="Clear search"
            >
              <FaTimes size={16} />
            </button>
          )}
        </div>
      </form>

      {/* Quick Results Dropdown */}
      {showDropdown && hasResults && (
        <QuickSearchResults
          results={results}
          onSelect={handleSelectResult}
        />
      )}
    </div>
  )
}

export default SearchBar