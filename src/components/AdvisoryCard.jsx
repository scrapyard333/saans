import { useState } from 'react'
import { AlertTriangle, Volume2, Square, Share2 } from 'lucide-react'
import IconFor from './IconFor'
import { ShareCardButton } from './WowCards'
import { t } from '../i18n'

function buildSpeechText(advisory) {
  const lines = [advisory.seasonNote, advisory.combinedRiskNote, ...(advisory.recommendations || []).map(r => r.text)]
  return lines.filter(Boolean).join('. ')
}

function buildShareText(advisory, profile) {
  const lines = [
    `Saans advisory for ${profile?.roleLabel} at ${profile?.locationLabel}:`,
    advisory.seasonNote,
    advisory.combinedRiskNote,
    ...(advisory.recommendations || []).map(r => `• ${r.text}`),
  ]
  return lines.filter(Boolean).join('\n')
}

export default function AdvisoryCard({ advisory, loading, error, profile, lang = 'en', onRetry, aqi, feelsLikeC }) {
  const [speaking, setSpeaking] = useState(false)

  function handleSpeak() {
    if (!advisory || typeof window === 'undefined' || !window.speechSynthesis) return
    if (speaking) {
      window.speechSynthesis.cancel()
      setSpeaking(false)
      return
    }
    const utterance = new SpeechSynthesisUtterance(buildSpeechText(advisory))
    utterance.rate = 0.95
    utterance.lang = lang === 'ur' ? 'ur-PK' : 'en-US'
    utterance.onend = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)
    window.speechSynthesis.speak(utterance)
    setSpeaking(true)
  }

  function handleShare() {
    if (!advisory) return
    const text = buildShareText(advisory, profile)
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  if (loading) {
    return (
      <div className="rounded-2xl bg-white border border-ink/5 shadow-sm p-6 animate-pulse space-y-3">
        <div className="h-4 w-2/3 bg-ink/10 rounded"></div>
        <div className="h-3 w-full bg-ink/10 rounded"></div>
        <div className="h-3 w-5/6 bg-ink/10 rounded"></div>
        <div className="h-3 w-4/6 bg-ink/10 rounded"></div>
      </div>
    )
  }

  if (error && !advisory) {
    return (
      <div className="rounded-2xl bg-white border border-ink/5 shadow-sm p-6 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber shrink-0 mt-0.5" />
        <p className="text-sm text-ink/60">
          {error}
        </p>
        {onRetry && <button onClick={onRetry} className="text-xs font-semibold text-teal-dark bg-teal-light px-3 py-2 rounded-full shrink-0">{t(lang, 'retry')}</button>}
      </div>
    )
  }

  if (!advisory) return null

  return (
    <div className="rounded-2xl bg-white border border-ink/5 shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display font-bold text-ink">{t(lang, 'madeForYou')}{advisory.source === 'fallback' ? ' · instant' : ' · AI'}</h3>
        <span className="text-xs text-ink/40 text-right">
          {profile?.roleLabel} · {profile?.locationLabel}
        </span>
      </div>

      {error && <p className="text-xs text-amber-700 bg-amber-light rounded-xl px-3 py-2 mb-3">{error}</p>}
      {advisory.seasonNote && (
        <p className="text-xs text-ink/50 mb-2 italic">{advisory.seasonNote}</p>
      )}

      {advisory.combinedRiskNote && (
        <div className="flex items-start gap-2 bg-amber-light border border-amber/20 rounded-xl px-3.5 py-2.5 mb-4">
          <AlertTriangle className="w-4 h-4 text-amber shrink-0 mt-0.5" />
          <p className="text-xs text-amber-700 font-medium leading-snug">{advisory.combinedRiskNote}</p>
        </div>
      )}

      <ul className="space-y-3.5 mb-5">
        {advisory.recommendations?.map((rec, i) => (
          <li key={i} className="flex items-start gap-3">
            <span className="w-8 h-8 rounded-full bg-teal-light flex items-center justify-center shrink-0">
              <IconFor name={rec.icon} className="w-4 h-4 text-teal-dark" />
            </span>
            <span className="text-sm text-ink/80 leading-snug mt-1.5">{rec.text}</span>
          </li>
        ))}
      </ul>

      <div className="flex gap-2 pt-3 border-t border-ink/5">
        <button
          onClick={handleSpeak}
          className="flex items-center gap-1.5 text-xs font-semibold text-teal-dark bg-teal-light hover:bg-teal/20 transition-colors px-3 py-2 rounded-full"
        >
          {speaking ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          {speaking ? t(lang, 'stop') : t(lang, 'listen')}
        </button>
        <button
          onClick={handleShare}
          className="flex items-center gap-1.5 text-xs font-semibold text-teal-dark bg-teal-light hover:bg-teal/20 transition-colors px-3 py-2 rounded-full"
        >
          <Share2 className="w-3.5 h-3.5" />
          {t(lang, 'share')}
        </button>
        <ShareCardButton profile={profile} aqi={aqi} feelsLikeC={feelsLikeC} />
        {error && onRetry && <button onClick={onRetry} className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 bg-amber-light px-3 py-2 rounded-full">{t(lang, 'retry')}</button>}
      </div>
    </div>
  )
}
