import { useState, useEffect } from 'react'
import { MessageSquarePlus } from 'lucide-react'

const STORAGE_KEY = 'saans_reports'

function loadReports(city) {
  try {
    const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
    return all[city] || []
  } catch {
    return []
  }
}

function saveReport(city, text) {
  const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
  const entry = { text, timestamp: Date.now() }
  all[city] = [entry, ...(all[city] || [])].slice(0, 10)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
  return all[city]
}

function relativeTime(ts) {
  const diffMin = Math.round((Date.now() - ts) / 60000)
  if (diffMin < 1) return 'just now'
  if (diffMin < 60) return `${diffMin} min ago`
  const diffHr = Math.round(diffMin / 60)
  if (diffHr < 24) return `${diffHr} hr ago`
  return `${Math.round(diffHr / 24)} day(s) ago`
}

export default function CommunityReports({ city }) {
  const [reports, setReports] = useState([])
  const [text, setText] = useState('')

  useEffect(() => { setReports(loadReports(city)) }, [city])

  function handleSubmit() {
    if (!text.trim()) return
    const updated = saveReport(city, text.trim())
    setReports(updated)
    setText('')
  }

  return (
    <div className="rounded-2xl bg-white border border-ink/5 shadow-sm p-6">
      <h3 className="font-display font-bold text-ink mb-1">Notes for {city}</h3>
      <p className="text-xs text-ink/50 mb-4">
        Jot a quick note on what you're noticing outside — visible haze, throat irritation, and so on.
        Saved on this device.
      </p>

      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          placeholder="e.g. Visibility is poor near Shahrah-e-Faisal..."
          className="flex-1 px-3.5 py-2 rounded-xl border border-ink/10 text-sm focus:border-teal outline-none"
        />
        <button
          onClick={handleSubmit}
          className="px-3.5 py-2 rounded-xl bg-teal text-white hover:bg-teal-dark transition-colors"
          aria-label="Add note"
        >
          <MessageSquarePlus className="w-4 h-4" />
        </button>
      </div>

      {reports.length === 0 ? (
        <p className="text-sm text-ink/40 text-center py-4">No notes yet for {city} — be the first.</p>
      ) : (
        <ul className="space-y-2.5">
          {reports.map((r, i) => (
            <li key={i} className="flex items-start justify-between gap-3 text-sm border-b border-ink/5 pb-2.5 last:border-0 last:pb-0">
              <span className="text-ink/80">{r.text}</span>
              <span className="text-xs text-ink/35 whitespace-nowrap shrink-0">{relativeTime(r.timestamp)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
