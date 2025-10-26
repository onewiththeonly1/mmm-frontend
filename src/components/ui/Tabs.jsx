// src/components/ui/Tabs.jsx
// Reusable tab navigation component
// Used for switching between Songs and Albums views

import { useState } from 'react'

/**
 * Tabs Component
 * 
 * Creates a tab interface with multiple panels
 * Only one tab is active at a time
 * 
 * @param {Array} tabs - Array of tab objects: [{ id, label, content }]
 * @param {String} defaultTab - ID of the tab to show by default
 */
function Tabs({ tabs, defaultTab }) {
  // Track which tab is currently active
  const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.id)

  // Find the current tab's content
  const activeContent = tabs.find(tab => tab.id === activeTab)?.content

  return (
    <div>
      {/* TAB HEADERS */}
      <div className="flex items-center gap-1 border-b border-gray-800 mb-6">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`
              px-6 py-3 font-semibold text-sm transition-all relative
              ${activeTab === tab.id
                ? 'text-white'
                : 'text-gray-400 hover:text-white'
              }
            `}
          >
            {tab.label}
            
            {/* Active tab indicator (green underline) */}
            {activeTab === tab.id && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
            )}
          </button>
        ))}
      </div>

      {/* TAB CONTENT */}
      <div>
        {activeContent}
      </div>
    </div>
  )
}

export default Tabs