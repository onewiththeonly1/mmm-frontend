// src/components/ui/Toast.jsx
// Toast notification for player messages

import { useEffect } from 'react'
import usePlayerStore from '../../store/playerStore'

function Toast() {
  const toastMessage = usePlayerStore((state) => state.toastMessage)

  if (!toastMessage) return null

  return (
    <div className="fixed bottom-32 left-1/2 -translate-x-1/2 z-50 animate-fade-in">
      <div className="bg-dark-elevated border border-primary rounded-lg px-6 py-3 shadow-xl">
        <p className="text-white text-sm font-medium">{toastMessage}</p>
      </div>
    </div>
  )
}

export default Toast