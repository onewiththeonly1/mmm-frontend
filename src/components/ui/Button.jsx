// src/components/ui/Button.jsx
// Reusable styled button component

/**
 * Button Component
 * 
 * @param {React.ReactNode} children - Button text/content
 * @param {string} variant - Style variant ('primary', 'secondary', 'danger')
 * @param {boolean} loading - Show loading spinner
 * @param {boolean} disabled - Disable button
 * @param {string} type - Button type (button, submit, reset)
 * @param {Function} onClick - Click handler
 * @param {Object} rest - Any other props
 */
function Button({ 
  children, 
  variant = 'primary', 
  loading = false, 
  disabled = false,
  type = 'button',
  onClick,
  ...rest 
}) {
  // Define styles for each variant
  const variants = {
    primary: 'bg-primary hover:bg-green-400 text-dark',
    secondary: 'bg-dark-elevated hover:bg-gray-700 text-white border-2 border-gray-700',
    danger: 'bg-red-600 hover:bg-red-700 text-white',
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`
        w-full px-6 py-3 rounded-lg font-semibold
        transition-all duration-200
        disabled:opacity-50 disabled:cursor-not-allowed
        flex items-center justify-center gap-2
        ${variants[variant]}
      `}
      {...rest}
    >
      {/* Loading spinner */}
      {loading && (
        <svg 
          className="animate-spin h-5 w-5" 
          xmlns="http://www.w3.org/2000/svg" 
          fill="none" 
          viewBox="0 0 24 24"
        >
          <circle 
            className="opacity-25" 
            cx="12" 
            cy="12" 
            r="10" 
            stroke="currentColor" 
            strokeWidth="4"
          />
          <path 
            className="opacity-75" 
            fill="currentColor" 
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      )}
      {children}
    </button>
  )
}

export default Button