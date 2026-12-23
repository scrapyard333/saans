import { useState } from 'react'
import { Send, Bot } from 'lucide-react'
export default function AskPage({ profile, aqi, weather, lang }) {
  const [msgs, setMsgs] = useState([{ from: 'bot', text: lang === 'ur' ? 'السلام علیکم! آج کی ہوا اور گرمی کے بارے میں کچھ بھی پوچھیں۔' : `Assalam-o-Alaikum! Ask me anything about today's air and heat in ${profile.city}.` }])
  const [input, setInput] = useState(''); const [busy, setBusy] = useState(false)
  async function send(q) {
    const question = (q || input).trim(); if (!question || busy) return
    setMsgs(m => [...m, { from: 'me', text: question }]); setInput(''); setBusy(true)
    try {
      const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), 15000)
      const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctrl.signal,
        body: JSON.stringify({ question, city: profile.city, aqi, feelsLikeC: weather?.feelsLikeC, role: profile.roleLabel, location: profile.locationLabel }) }).finally(() => clearTimeout(timer))
      const d = await r.json()
      setMsgs(m => [...m, { from: 'bot', text: d.answer || d.error || 'Sorry, please try again.' }])
    } catch { setMsgs(m => [...m, { from: 'bot', text: 'Connection timed out. Please try again.' }]) }
    setBusy(false)
  }
  const chips = ['Should my child play outside today?', 'Do I need a mask today?', 'کیا آج اسکول جانا محفوظ ہے؟', 'Best time for a walk?']
  return (
    <div className="max-w-3xl mx-auto px-5 py-8 space-y-4 animate-fadeUp">
      <h2 className="font-display font-extrabold text-2xl text-ink flex items-center gap-2"><Bot className="w-6 h-6 text-teal" />Ask SAANS</h2>
      <div className="flex flex-wrap gap-2">{chips.map(c => <button key={c} onClick={() => send(c)} className="text-xs font-medium bg-teal-light text-teal-dark px-3 py-1.5 rounded-full hover:bg-teal/20">{c}</button>)}</div>
      <div className="space-y-3" aria-live="polite">
        {msgs.map((m, i) => <div key={i} className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${m.from === 'me' ? 'ml-auto bg-teal text-white' : 'bg-white border border-ink/5 text-ink/80 shadow-sm'}`}>{m.text}</div>)}
        {busy && <p className="text-sm text-ink/40 animate-pulse">Saans is thinking…</p>}
      </div>
      <form onSubmit={e => { e.preventDefault(); send() }} className="flex gap-2 sticky bottom-4">
        <input value={input} onChange={e => setInput(e.target.value)} maxLength={300} placeholder="Ask about air, heat, mask, school…" className="flex-1 rounded-full border border-ink/10 bg-white px-4 py-3 text-sm shadow-sm" />
        <button disabled={busy} className="rounded-full bg-teal text-white px-4 py-3 font-semibold disabled:opacity-50" aria-label="Send"><Send className="w-4 h-4" /></button>
      </form>
    </div>
  )
}
