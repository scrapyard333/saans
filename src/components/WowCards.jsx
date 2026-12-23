import { useEffect, useState } from 'react'
import { ShieldCheck, Clock, Download, Share2 } from 'lucide-react'
import { healthRiskScore, protectionGuide, bestTimeSlots, classifyAqi } from '../constants'
import { t } from '../i18n'

export function RiskScoreCard({ aqi, feelsLikeC, profile, lang }) {
  const r = healthRiskScore({ aqi, feelsLikeC, roleId: profile.role, locationId: profile.location })
  if (!r) return null
  const color = r.score < 25 ? '#0F766E' : r.score < 50 ? '#F59E0B' : r.score < 70 ? '#EA580C' : '#DC2626'
  return (
    <section className="rounded-3xl bg-gradient-to-br from-ink via-teal-dark to-teal text-white p-6 shadow-xl shadow-teal/20" aria-label={t(lang, 'riskScore')}>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-bold">{t(lang, 'riskScore')}</h3>
          <p className="text-white/60 text-xs mt-1">{profile.roleLabel} · {profile.locationLabel} · {profile.city}</p>
          <p className="mt-3 text-2xl font-display font-extrabold" style={{ color }}>{r.label} {lang === 'ur' ? 'خطرہ' : 'risk'}{r.estimated ? <span className="text-xs font-semibold text-amber-300"> · {lang === 'ur' ? 'اندازہ — لائیو AQI دستیاب نہیں' : 'estimate — live AQI unavailable'}</span> : null}</p>
        </div>
        <div className="relative w-28 h-28 shrink-0">
          <svg viewBox="0 0 100 100" className="w-28 h-28 -rotate-90"><circle cx="50" cy="50" r="42" fill="none" stroke="#ffffff22" strokeWidth="10"/><circle cx="50" cy="50" r="42" fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" strokeDasharray={`${r.score * 2.64} 264`}/></svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center"><span className="text-3xl font-display font-extrabold">{r.score}</span><span className="text-[10px] text-white/50">/ 100</span></div>
        </div>
      </div>
    </section>
  )
}

export function ProtectionCard({ aqi, feelsLikeC, profile, lang }) {
  const g = protectionGuide({ aqi, feelsLikeC, roleId: profile.role })
  const rows = [[`😷 ${t(lang, 'mask')}`, g.mask], [`🏠 ${t(lang, 'indoorOutdoor')}`, g.indoor], [`🎒 ${t(lang, 'schoolWork')}`, g.schoolWork], [`💧 ${t(lang, 'hydration')}`, g.hydration]]
  return (
    <section className="rounded-3xl bg-white/85 backdrop-blur border border-white/60 shadow-lg shadow-teal/5 p-6">
      <h3 className="font-display font-bold text-ink flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-teal" />{t(lang, 'protection')}</h3>
      <ul className="mt-4 space-y-3">{rows.map(([k, v]) => <li key={k} className="text-sm"><span className="font-semibold text-ink">{k}:</span> <span className="text-ink/70">{v}</span></li>)}</ul>
      {g.vulnerable && <p className="mt-3 text-xs text-amber-700 bg-amber-light rounded-xl px-3 py-2">{g.vulnerable}</p>}
    </section>
  )
}

export function BestTimeCard({ city, aqi, lang }) {
  const [slots, setSlots] = useState(null); const [error, setError] = useState(null)
  useEffect(() => {
    let live = true
    fetch(`/api/forecast?city=${encodeURIComponent(city)}`).then(r => r.json().then(d => ({ ok: r.ok, d })))
      .then(({ ok, d }) => { if (!live) return; if (!ok) setError(d.error || 'Forecast unavailable.'); else setSlots(d.slots) })
      .catch(() => live && setError('Forecast unavailable right now.'))
    return () => { live = false }
  }, [city])
  const ranked = slots ? bestTimeSlots(slots.slice(0, 8), aqi) : []
  const fmt = s => new Date(s.replace(' ', 'T')).toLocaleString([], { weekday: 'short', hour: 'numeric' })
  return (
    <section className="rounded-3xl bg-white/85 backdrop-blur border border-white/60 shadow-lg shadow-teal/5 p-6">
      <h3 className="font-display font-bold text-ink flex items-center gap-2"><Clock className="w-5 h-5 text-teal" />{t(lang, 'bestTime')}</h3>
      {error && <p className="text-sm text-ink/50 mt-3">{error}</p>}
      {!slots && !error && <p className="text-sm text-ink/40 mt-3 animate-pulse">{t(lang, 'loadingForecast')}</p>}
      {ranked.length > 0 && <>
        <p className="text-sm text-ink/70 mt-2">{t(lang, 'best')}: <strong className="text-teal-dark">{fmt(ranked[0].time)}</strong> · feels {ranked[0].feelsLikeC}°C · {ranked[0].condition}</p>
        <div className="mt-4 flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {slots.slice(0, 8).map(s => { const sc = bestTimeSlots([s], aqi)[0].score; return (
            <div key={s.time} className="shrink-0 w-20 rounded-xl bg-sand border border-ink/5 p-2 text-center">
              <p className="text-[11px] font-semibold text-ink/60">{fmt(s.time)}</p>
              <p className="font-display font-bold text-ink">{s.feelsLikeC}°</p>
              <div className="h-1.5 rounded bg-ink/10 mt-1"><div className="h-1.5 rounded bg-teal" style={{ width: `${sc}%` }} /></div>
              <p className="text-[10px] text-ink/40 mt-1">{sc}/100</p>
            </div>) })}
        </div>
        <p className="text-[11px] text-ink/35 mt-2">{t(lang, 'scoreNote')} ({aqi ?? '—'}).</p>
      </>}
    </section>
  )
}

export function ShareCardButton({ profile, aqi, feelsLikeC }) {
  async function share() {
    const r = healthRiskScore({ aqi, feelsLikeC, roleId: profile.role, locationId: profile.location })
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1080
    const x = c.getContext('2d')
    const grad = x.createLinearGradient(0, 0, 1080, 1080); grad.addColorStop(0, '#0B2027'); grad.addColorStop(1, '#0F766E')
    x.fillStyle = grad; x.fillRect(0, 0, 1080, 1080)
    x.fillStyle = '#fff'; x.font = '800 92px sans-serif'; x.fillText('Saans', 80, 160)
    x.font = '500 40px sans-serif'; x.fillStyle = '#A7D7C5'; x.fillText('breathe smart · Pakistan', 84, 220)
    x.fillStyle = '#fff'; x.font = '700 64px sans-serif'; x.fillText(profile.city, 80, 380)
    x.font = '500 44px sans-serif'
    x.fillText(`AQI ${aqi ?? '—'} · ${classifyAqi(aqi).label}`, 80, 480)
    x.fillText(`Feels like ${feelsLikeC ?? '—'}°C`, 80, 560)
    if (r) { x.font = '800 72px sans-serif'; x.fillText(`My risk score: ${r.score}/100`, 80, 720); x.font = '600 44px sans-serif'; x.fillText(`${r.label} {lang === 'ur' ? 'خطرہ' : 'risk'} · ${profile.roleLabel}`, 80, 790) }
    x.font = '500 36px sans-serif'; x.fillStyle = '#A7D7C5'; x.fillText('saans-eight.vercel.app', 80, 980)
    const blob = await new Promise(res => c.toBlob(res, 'image/png'))
    const file = new File([blob], 'saans-safety-card.png', { type: 'image/png' })
    if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: 'My Saans safety card' }); return } catch { /* download */ } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'saans-safety-card.png'; a.click(); URL.revokeObjectURL(a.href)
  }
  return <button onClick={share} className="flex items-center gap-1.5 text-xs font-semibold text-white bg-ink hover:bg-teal-dark transition-colors px-3 py-2 rounded-full"><Share2 className="w-3.5 h-3.5" />Safety card<Download className="w-3.5 h-3.5" /></button>
}
