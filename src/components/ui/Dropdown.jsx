// src/components/ui/Dropdown.jsx
// Reusable dropdown component for sorting and filtering

import { useState, useRef, useEffect } from 'react'
import { FaChevronDown } from 'react-icons/fa'

/**
 * Dropdown Component
 * 
 * A custom dropdown menu that:
 * - Shows selected option
 * - Opens menu on click
 * - Closes when clicking outside
 * 
 * @param {String} label - Label shown before the dropdown
 * @param {Array} options - Array of {value, label} objects
 * @param {String} value - Currently selected value
 * @param {Function} onChange - Callback when selection changes
 */
function Dropdown({ label, options, value, onChange }) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef(null)

  // Find the selected option's label
  const selectedOption = options.find(opt => opt.value === value)

  /**
   * Handle selection of an option
   */
  const handleSelect = (optionValue) => {
    onChange(optionValue)
    setIsOpen(false)
  }

  /**
   * Close dropdown when clicking outside
   */
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Dropdown Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-dark-elevated rounded-lg 
                   text-sm text-gray-300 hover:bg-gray-800 transition-colors"
      >
        {label && <span className="text-gray-500">{label}:</span>}
        <span className="text-white">{selectedOption?.label}</span>
        <FaChevronDown 
          size={12} 
          className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} 
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute top-full left-0 mt-2 min-w-full w-48 
                        bg-dark-elevated rounded-lg border border-gray-800 
                        shadow-xl z-50 py-2">
          {options.map((option) => (
            <button
              key={option.value}
              onClick={() => handleSelect(option.value)}
              className={`
                w-full px-4 py-2 text-left text-sm transition-colors
                ${value === option.value
                  ? 'bg-primary text-dark font-semibold'
                  : 'text-gray-300 hover:bg-gray-800'
                }
              `}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default Dropdown