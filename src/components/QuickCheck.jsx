import { useState } from 'react'
import { Search, X, Loader2 } from 'lucide-react'
import { classifyAqi, classifyHeat, TONE_STYLES } from '../constants'
import IconFor from './IconFor'

export default function QuickCheck({ profile }) {
  const [open, setOpen] = useState(false)
  const [cityInput, setCityInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null)

  async function handleCheck() {
    const city = cityInput.trim()
    if (!city) return
    setLoading(true); setError(null); setResult(null)

    try {
      const [aqiRes, weatherRes] = await Promise.all([
        fetch(`/api/aqi?city=${encodeURIComponent(city)}`).then(r => r.json().then(d => ({ ok: r.ok, d }))),
        fetch(`/api/weather?city=${encodeURIComponent(city)}`).then(r => r.json().then(d => ({ ok: r.ok, d }))),
      ])

      if (!aqiRes.ok && !weatherRes.ok) {
        throw new Error('Could not find data for that city. Try a nearby major city.')
      }

      const aqiValue = aqiRes.ok ? aqiRes.d.aqi : null
      const weatherData = weatherRes.ok ? weatherRes.d : null

      const { label: aqiCategory } = classifyAqi(aqiValue)
      const { label: heatCategory } = classifyHeat(weatherData?.feelsLikeC)

      const advRes = await fetch('/api/advisory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          city,
          aqi: aqiValue ?? null,
          aqiCategory,
          tempC: weatherData?.tempC ?? null,
          feelsLikeC: weatherData?.feelsLikeC ?? null,
          heatCategory,
          role: profile?.roleLabel || 'General visitor',
          location: profile?.locationLabel || 'Outdoors',
          date: new Date().toDateString(),
        }),
      })
      const advisory = advRes.ok ? await advRes.json() : null

      setResult({ city, aqi: aqiValue, weatherData, advisory })
    } catch (err) {
      setError(err.message)
    }
    setLoading(false)
  }

  function handleClose() {
    setOpen(false)
    setResult(null)
    setError(null)
    setCityInput('')
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full flex items-center justify-center gap-2 text-sm font-semibold text-teal-dark bg-white border border-dashed border-teal/30 hover:bg-teal-light transition-colors rounded-2xl py-3"
      >
        <Search className="w-4 h-4" />
        Check another location
      </button>
    )
  }

  return (
    <div className="rounded-2xl bg-white border border-ink/5 shadow-sm p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-display font-semibold text-ink text-sm">Check another location</h3>
        <button onClick={handleClose} className="text-ink/40 hover:text-ink/70">
          <X className="w-4 h-4" />
        </button>
      </div>
      <p className="text-xs text-ink/45 mb-3">
        This is a one-off lookup — it won't change your saved city or profile.
      </p>

      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={cityInput}
          onChange={(e) => setCityInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleCheck()}
          placeholder="Type a city..."
          className="flex-1 px-3.5 py-2 rounded-xl border border-ink/10 text-sm focus:border-teal outline-none"
        />
        <button
          onClick={handleCheck}
          disabled={loading}
          className="px-4 py-2 rounded-xl bg-teal text-white text-sm font-semibold hover:bg-teal-dark transition-colors disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Check'}
        </button>
      </div>

      {error && <p className="text-xs text-danger">{error}</p>}

      {result && (
        <div className="space-y-3 animate-fadeUp">
          <div className="grid grid-cols-2 gap-3">
            {result.aqi != null && (() => {
              const { label, tone } = classifyAqi(result.aqi)
              const s = TONE_STYLES[tone]
              return (
                <div className={`rounded-xl ${s.bg} p-3`}>
                  <p className="text-[10px] font-semibold uppercase text-ink/40">AQI</p>
                  <p className={`text-xl font-extrabold ${s.text}`}>{result.aqi}</p>
                  <p className={`text-xs font-medium ${s.text}`}>{label}</p>
                </div>
              )
            })()}
            {result.weatherData && (() => {
              const { label, tone } = classifyHeat(result.weatherData.feelsLikeC)
              const s = TONE_STYLES[tone]
              return (
                <div className={`rounded-xl ${s.bg} p-3`}>
                  <p className="text-[10px] font-semibold uppercase text-ink/40">Feels Like</p>
                  <p className={`text-xl font-extrabold ${s.text}`}>{result.weatherData.feelsLikeC}°</p>
                  <p className={`text-xs font-medium ${s.text}`}>{label}</p>
                </div>
              )
            })()}
          </div>

          {result.advisory?.recommendations && (
            <ul className="space-y-2 pt-1">
              {result.advisory.recommendations.slice(0, 3).map((rec, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-ink/70">
                  <IconFor name={rec.icon} className="w-3.5 h-3.5 text-teal-dark shrink-0 mt-0.5" />
                  {rec.text}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
