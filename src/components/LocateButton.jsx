import { useState } from 'react'
import { LocateFixed, Loader2 } from 'lucide-react'

export default function LocateButton({ onDetected }) {
  const [status, setStatus] = useState('idle') // idle | locating | error

  function handleClick() {
    if (!navigator.geolocation) {
      setStatus('error')
      return
    }
    setStatus('locating')

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords
        try {
          const res = await fetch(`/api/geocode?lat=${latitude}&lon=${longitude}`)
          const data = await res.json()
          if (!res.ok) throw new Error(data.error)
          onDetected(data.city)
          setStatus('idle')
        } catch {
          setStatus('error')
        }
      },
      () => setStatus('error'),
      { timeout: 8000 }
    )
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleClick}
        disabled={status === 'locating'}
        className="flex items-center gap-1.5 text-xs font-semibold text-teal-dark bg-teal-light hover:bg-teal/20 transition-colors px-3 py-1.5 rounded-full disabled:opacity-60"
      >
        {status === 'locating' ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <LocateFixed className="w-3.5 h-3.5" />
        )}
        {status === 'locating' ? 'Finding you...' : 'Use my current location'}
      </button>
      {status === 'error' && (
        <p className="text-xs text-danger mt-1.5">
          Couldn't detect your location — please pick or type your city instead.
        </p>
      )}
    </div>
  )
}
