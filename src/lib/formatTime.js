// src/lib/formatTime.js
// Utility functions for formatting time

/**
 * Format seconds into MM:SS format
 * Examples:
 *   65 → "1:05"
 *   3665 → "61:05"
 *   0 → "0:00"
 * 
 * @param {Number} seconds - Time in seconds
 * @returns {String} Formatted time string
 */
export function formatTime(seconds) {
  if (!seconds || isNaN(seconds)) return '0:00'
  
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  
  // Pad seconds with leading zero if needed
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

/**
 * Format seconds into HH:MM:SS format (for songs longer than 1 hour)
 * 
 * @param {Number} seconds - Time in seconds
 * @returns {String} Formatted time string
 */
export function formatTimeLong(seconds) {
  if (!seconds || isNaN(seconds)) return '0:00:00'
  
  const hours = Math.floor(seconds / 3600)
  const mins = Math.floor((seconds % 3600) / 60)
  const secs = Math.floor(seconds % 60)
  
  if (hours > 0) {
    return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }
  
  return `${mins}:${secs.toString().padStart(2, '0')}`
}