import { useEffect, useState } from 'react'
import { classifyAqi } from '../constants'
import { t } from '../i18n'
const COLORS = { good: '#0F766E', moderate: '#F59E0B', sensitive: '#EA580C', unhealthy: '#DC2626', 'very-unhealthy': '#9333EA', hazardous: '#7F1D1D', neutral: '#9CA3AF' }
export default function MapPage({ profile, onSelectCity, lang }) {
  const [cities, setCities] = useState(null); const [error, setError] = useState(null); const [compare, setCompare] = useState([])
  useEffect(() => { fetch('/api/cities').then(r => r.json().then(d => ({ ok: r.ok, d }))).then(({ ok, d }) => ok ? setCities(d.cities) : setError(d.error)).catch(() => setError('Could not load city data.')) }, [])
  const toggle = c => setCompare(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev.slice(-2), c])
  const compared = (cities || []).filter(c => compare.includes(c.city))
  return (
    <div className="max-w-3xl mx-auto px-5 py-8 space-y-5 animate-fadeUp">
      <h2 className="font-display font-extrabold text-2xl text-ink">🗺️ {t(lang, 'map')}</h2>
      <p className="text-sm text-ink/55">{t(lang, 'mapIntro')}</p>
      {error && <p className="text-sm text-danger bg-danger-light rounded-xl p-4">{error}</p>}
      {!cities && !error && <p className="text-ink/40 animate-pulse">{t(lang, 'loadingCities')}</p>}
      {cities && <p className="text-xs font-semibold text-teal-dark bg-teal-light rounded-full px-3 py-1.5 inline-block">{cities.filter(c => c.aqi != null).length}/20 {t(lang, 'reporting')}</p>}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {(cities || []).map(c => { const tone = classifyAqi(c.aqi).tone; return (
          <div key={c.city} className={`rounded-2xl p-4 text-white shadow-sm ${profile.city === c.city ? 'ring-4 ring-ink/70' : ''}`} style={{ background: COLORS[tone] }}>
            <button onClick={() => onSelectCity(c.city)} className="text-left w-full">
              <p className="font-display font-bold">{c.city}</p>
              <p className="text-3xl font-display font-extrabold mt-1">{c.aqi ?? '—'}</p>
              <p className="text-xs text-white/80">{c.aqi == null ? t(lang, 'unknown') : classifyAqi(c.aqi).label}</p>{c.station && <p className="text-[10px] text-white/60 truncate">{c.station}{c.distanceKm != null ? ` · ${c.distanceKm} km` : ''}</p>}
            </button>
            <label className="flex items-center gap-1.5 text-xs mt-3 cursor-pointer"><input type="checkbox" checked={compare.includes(c.city)} onChange={() => toggle(c.city)} className="accent-white" />{t(lang, 'compare')}</label>
          </div>) })}
      </div>
      {compared.length > 1 && (
        <section className="rounded-2xl bg-white border border-ink/5 shadow-sm p-6">
          <h3 className="font-display font-bold text-ink">{t(lang, 'compare')}</h3>
          <div className="grid grid-cols-3 gap-3 mt-4 text-center">
            {compared.map(c => <div key={c.city} className="rounded-xl bg-sand p-3"><p className="font-semibold text-sm text-ink">{c.city}</p><p className="text-2xl font-display font-extrabold" style={{ color: COLORS[classifyAqi(c.aqi).tone] }}>{c.aqi ?? '—'}</p><p className="text-[11px] text-ink/50">{classifyAqi(c.aqi).label}</p></div>)}
          </div>
          <p className="text-sm text-teal-dark font-medium mt-4">{t(lang, 'cleanest')}: {[...compared].filter(c => c.aqi != null).sort((a, b) => a.aqi - b.aqi)[0]?.city || '—'}</p>
        </section>
      )}
    </div>
  )
}
