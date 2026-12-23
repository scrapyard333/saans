import { useState, useEffect, useCallback } from 'react'
import { MapPin, NotebookText, Trash2, RefreshCw } from 'lucide-react'

const STORAGE_KEY = 'saans_reports'

function relativeTime(ts) {
  const diffMin = Math.round((Date.now() - ts) / 60000)
  if (diffMin < 1) return 'just now'
  if (diffMin < 60) return `${diffMin} min ago`
  const diffHr = Math.round(diffMin / 60)
  if (diffHr < 24) return `${diffHr} hr ago`
  return `${Math.round(diffHr / 24)} day(s) ago`
}

function loadAll() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
  } catch {
    return {}
  }
}

export default function Activity({ currentCity }) {
  const [allReports, setAllReports] = useState({})

  const refresh = useCallback(() => {
    setAllReports(loadAll())
  }, [])

  // Load on mount, and also whenever the tab regains focus/visibility —
  // covers the case where a note was added on the Dashboard in the same session.
  useEffect(() => {
    refresh()
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [refresh])

  function deleteNote(city, index) {
    const updated = { ...allReports }
    updated[city] = updated[city].filter((_, i) => i !== index)
    if (updated[city].length === 0) delete updated[city]
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    setAllReports(updated)
  }

  function clearCity(city) {
    const updated = { ...allReports }
    delete updated[city]
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    setAllReports(updated)
  }

  const cities = Object.keys(allReports).filter((c) => allReports[c]?.length)

  return (
    <div className="max-w-3xl mx-auto px-5 py-8 space-y-6 animate-fadeUp">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink mb-1">Your activity</h1>
          <p className="text-ink/50 text-sm">Every note you've logged, across every city you've checked.</p>
        </div>
        <button
          onClick={refresh}
          className="flex items-center gap-1.5 text-xs font-semibold text-teal-dark bg-teal-light hover:bg-teal/20 transition-colors px-3 py-2 rounded-full shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh
        </button>
      </div>

      {cities.length === 0 ? (
        <div className="rounded-2xl bg-white border border-ink/5 shadow-sm p-8 text-center">
          <NotebookText className="w-6 h-6 text-ink/20 mx-auto mb-2" />
          <p className="text-sm text-ink/40">
            No notes yet. Head to your dashboard and jot down what you're noticing outside.
          </p>
        </div>
      ) : (
        cities.map((city) => (
          <div key={city} className="rounded-2xl bg-white border border-ink/5 shadow-sm p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-teal" />
                <h3 className="font-display font-semibold text-ink">{city}</h3>
                {city === currentCity && (
                  <span className="text-[10px] font-semibold uppercase tracking-wide bg-teal-light text-teal-dark px-2 py-0.5 rounded-full">
                    Current
                  </span>
                )}
              </div>
              <button
                onClick={() => clearCity(city)}
                className="text-xs text-ink/35 hover:text-danger transition-colors"
              >
                Clear all
              </button>
            </div>
            <ul className="space-y-2">
              {allReports[city].map((r, i) => (
                <li key={i} className="flex items-start justify-between gap-3 text-sm border-b border-ink/5 pb-2 last:border-0 last:pb-0 group">
                  <span className="text-ink/80">{r.text}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-ink/35 whitespace-nowrap">{relativeTime(r.timestamp)}</span>
                    <button
                      onClick={() => deleteNote(city, i)}
                      className="text-ink/20 hover:text-danger transition-colors opacity-0 group-hover:opacity-100"
                      aria-label="Delete note"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))
      )}
    </div>
  )
}
