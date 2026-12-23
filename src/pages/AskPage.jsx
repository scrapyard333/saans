import { useEffect, useRef, useState } from 'react'
import { Send, Bot, Mic, Volume2, Trash2, Sparkles } from 'lucide-react'
import { t } from '../i18n'
import { classifyAqi, healthRiskScore } from '../constants'
const KEY = 'saans_chat'
export default function AskPage({ profile, aqi, weather, lang }) {
  const greeting = () => ({ from: 'bot', text: lang === 'ur' ? `السلام علیکم! میں سانس ہوں — ${profile.city} کی ہوا، گرمی اور موسم کا آپ کا ساتھی۔ کچھ بھی پوچھیں۔` : `Assalam-o-Alaikum! I'm Saans, your climate companion for ${profile.city}. Ask me anything — air, heat, mask, school, tomorrow, in English, Urdu or Roman Urdu.` })
  const [msgs, setMsgs] = useState(() => { try { const m = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(m) && m.length ? m : [greeting()] } catch { return [greeting()] } })
  const [input, setInput] = useState(''); const [busy, setBusy] = useState(false)
  const [followUps, setFollowUps] = useState([]); const [forecast, setForecast] = useState([])
  const [listening, setListening] = useState(false)
  const endRef = useRef(null)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(msgs.slice(-40))) } catch {} endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs, busy])
  useEffect(() => { fetch(`/api/forecast?city=${encodeURIComponent(profile.city)}`).then(r => r.ok ? r.json() : null).then(d => d && setForecast(d.slots || [])).catch(() => {}) }, [profile.city])
  async function send(q) {
    const question = (q || input).trim(); if (!question || busy) return
    const history = msgs.slice(-12)
    setMsgs(m => [...m, { from: 'me', text: question }]); setInput(''); setBusy(true); setFollowUps([])
    try {
      const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), 25000)
      const risk = healthRiskScore({ aqi, feelsLikeC: weather?.feelsLikeC, roleId: profile.role, locationId: profile.location })
      const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctrl.signal,
        body: JSON.stringify({ question, history, lang, city: profile.city, aqi, aqiCategory: classifyAqi(aqi).label, tempC: weather?.tempC, feelsLikeC: weather?.feelsLikeC, humidity: weather?.humidity, condition: weather?.condition, windKmh: weather?.windKmh, role: profile.roleLabel, location: profile.locationLabel, riskScore: risk?.score, forecast: forecast.slice(0, 8) }) }).finally(() => clearTimeout(timer))
      const d = await r.json()
      setMsgs(m => [...m, { from: 'bot', text: d.answer || d.error || 'Sorry, please try again.', source: d.source, reason: d.meta?.reason }])
      setFollowUps(d.followUps || [])
    } catch { setMsgs(m => [...m, { from: 'bot', text: lang === 'ur' ? 'کنکشن میں دیر ہو گئی، دوبارہ کوشش کریں۔' : 'That took too long — please ask again.' }]) }
    setBusy(false)
  }
  function voice() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) return
    const rec = new SR(); rec.lang = lang === 'ur' ? 'ur-PK' : 'en-PK'; rec.interimResults = false
    rec.onresult = e => { const text = e.results[0][0].transcript; setInput(text); send(text) }
    rec.onend = () => setListening(false); rec.onerror = () => setListening(false)
    setListening(true); rec.start()
  }
  function speak(text) {
    if (!window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text); u.lang = /[\u0600-\u06FF]/.test(text) ? 'ur-PK' : 'en-US'; u.rate = 0.97
    window.speechSynthesis.speak(u)
  }
  const chips = lang === 'ur' ? ['کیا بچے باہر کھیل سکتے ہیں؟','ماسک پہنوں؟','واک کا بہترین وقت؟','کل موسم کیسا ہوگا؟'] : ['Should my child play outside today?', 'Do I need a mask today?', 'Best time for a walk?', 'Kal mausam kaisa rahega?']
  const hasVoice = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)
  return (
    <div className="max-w-3xl mx-auto px-5 py-8 space-y-4 animate-fadeUp" dir={lang === 'ur' ? 'rtl' : 'ltr'}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display font-extrabold text-2xl text-ink flex items-center gap-2"><Bot className="w-6 h-6 text-teal" />{t(lang, 'askTitle')}</h2>
          <p className="text-sm text-ink/55 mt-1">{t(lang, 'askIntro')}</p>
        </div>
        <button onClick={() => { setMsgs([greeting()]); setFollowUps([]) }} className="shrink-0 flex items-center gap-1 text-xs font-semibold text-ink/50 bg-white border border-ink/10 px-3 py-2 rounded-full"><Trash2 className="w-3.5 h-3.5" />{t(lang, 'clearChat')}</button>
      </div>
      <div className="flex flex-wrap gap-2 text-xs font-semibold">
        <span className="bg-teal text-white px-3 py-1.5 rounded-full">📍 {profile.city}</span>
        <span className="bg-white border border-ink/10 text-ink/70 px-3 py-1.5 rounded-full">{t(lang, 'liveNow')}: AQI {aqi ?? '—'} · {classifyAqi(aqi).label}</span>
        <span className="bg-white border border-ink/10 text-ink/70 px-3 py-1.5 rounded-full">🌡️ {weather?.feelsLikeC ?? '—'}°C · {weather?.condition || ''}</span>
        <span className="bg-amber-light text-amber-700 px-3 py-1.5 rounded-full">{profile.roleLabel} · {profile.locationLabel}</span>
      </div>
      <div className="flex flex-wrap gap-2">{chips.map(c => <button key={c} onClick={() => send(c)} className="text-xs font-medium bg-teal-light text-teal-dark px-3 py-1.5 rounded-full hover:bg-teal/20">{c}</button>)}</div>
      <div className="space-y-3" aria-live="polite">
        {msgs.map((m, i) => (
          <div key={i} className={`max-w-[88%] rounded-3xl px-4 py-3 text-sm leading-relaxed shadow-sm ${m.from === 'me' ? 'ml-auto bg-gradient-to-br from-teal to-teal-dark text-white rounded-br-md' : 'bg-white/90 backdrop-blur border border-ink/5 text-ink/85 rounded-bl-md'}`}>
            <p className="whitespace-pre-wrap">{m.text}</p>
            {m.from === 'bot' && <div className="flex items-center gap-2 mt-2">
              <button onClick={() => speak(m.text)} className="flex items-center gap-1 text-[11px] font-semibold text-teal-dark bg-teal-light px-2 py-1 rounded-full"><Volume2 className="w-3 h-3" />{t(lang, 'listen')}</button>
              {m.source && <span className="text-[10px] text-ink/35 flex items-center gap-0.5"><Sparkles className="w-3 h-3" />{m.source === 'ai' ? 'SAANS AI' : 'instant'}{m.source !== 'ai' && m.reason ? ` · ${m.reason}` : ''}</span>}
            </div>}
          </div>))}
        {busy && <div className="max-w-[60%] bg-white border border-ink/5 rounded-3xl rounded-bl-md px-4 py-3 text-sm text-ink/50 shadow-sm"><span className="animate-pulse">{t(lang, 'thinking')}</span><span className="inline-flex gap-1 ml-2"><span className="w-1.5 h-1.5 rounded-full bg-teal animate-bounce" /><span className="w-1.5 h-1.5 rounded-full bg-teal animate-bounce [animation-delay:120ms]" /><span className="w-1.5 h-1.5 rounded-full bg-teal animate-bounce [animation-delay:240ms]" /></span></div>}
        <div ref={endRef} />
      </div>
      {followUps.length > 0 && <div className="flex flex-wrap gap-2">{followUps.map(c => <button key={c} onClick={() => send(c)} className="text-xs font-medium bg-amber-light text-amber-700 px-3 py-1.5 rounded-full hover:bg-amber/30">{c}</button>)}</div>}
      <form onSubmit={e => { e.preventDefault(); send() }} className="flex gap-2 sticky bottom-4">
        <input value={input} onChange={e => setInput(e.target.value)} maxLength={500} placeholder={t(lang, 'askPlaceholder')} className="flex-1 rounded-full border border-ink/10 bg-white/95 backdrop-blur px-4 py-3 text-sm shadow-md" />
        {hasVoice && <button type="button" onClick={voice} aria-label={t(lang, 'voice')} className={`rounded-full px-4 py-3 shadow-md ${listening ? 'bg-danger text-white animate-pulse' : 'bg-white text-teal-dark border border-ink/10'}`}><Mic className="w-4 h-4" /></button>}
        <button disabled={busy} className="rounded-full bg-teal text-white px-4 py-3 font-semibold shadow-md disabled:opacity-50" aria-label="Send"><Send className="w-4 h-4" /></button>
      </form>
    </div>
  )
}
