// src/components/ui/Input.jsx
// Reusable styled input component
// This ensures consistent styling across all forms

/**
 * Input Component
 * 
 * @param {string} label - Label text above input
 * @param {string} type - Input type (text, email, password, etc.)
 * @param {string} error - Error message to display
 * @param {string} placeholder - Placeholder text
 * @param {boolean} required - Is this field required?
 * @param {Object} rest - Any other props (onChange, value, etc.)
 */
function Input({ label, type = 'text', error, placeholder, required, ...rest }) {
  return (
    <div className="w-full">
      {/* Label */}
      {label && (
        <label className="block text-sm font-medium text-gray-300 mb-2">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      
      {/* Input field */}
      <input
        type={type}
        placeholder={placeholder}
        required={required}
        className={`
          w-full px-4 py-3 rounded-lg
          bg-dark-elevated text-white
          border-2 transition-colors
          focus:outline-none focus:ring-2 focus:ring-primary
          ${error 
            ? 'border-red-500 focus:border-red-500' 
            : 'border-transparent hover:border-gray-700'
          }
        `}
        {...rest}
      />
      
      {/* Error message */}
      {error && (
        <p className="mt-2 text-sm text-red-500">
          {error}
        </p>
      )}
    </div>
  )
}

export default Input