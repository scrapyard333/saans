import { t } from '../i18n'
export default function Hero({ city, dateLabel, aqi, lang = 'en' }) {
  const grad = aqi == null ? 'from-ink via-teal-dark to-sky-700' : aqi <= 50 ? 'from-teal-dark via-teal to-sky-500' : aqi <= 100 ? 'from-teal-dark via-amber-600 to-amber' : aqi <= 200 ? 'from-ink via-orange-700 to-danger' : 'from-ink via-purple-900 to-danger'
  return (
    <div className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${grad} px-6 py-7 mb-1 shadow-xl shadow-teal/20`}>
      {/* Signature element: an animated breath-wave line, echoing the app name "Saans" (breath) */}
      <svg
        className="absolute inset-x-0 bottom-0 w-full h-16 opacity-30"
        viewBox="0 0 400 60"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 30 Q 25 5, 50 30 T 100 30 T 150 30 T 200 30 T 250 30 T 300 30 T 350 30 T 400 30"
          fill="none"
          stroke="#A7D7C5"
          strokeWidth="2"
        />
      </svg>

      <p className="relative text-xs font-semibold uppercase tracking-widest text-sage/80 mb-1.5">
        {dateLabel}
      </p>
      <h1 className="relative font-display text-3xl font-bold text-white mb-1">{city}</h1>
      <p className="relative text-white/50 text-sm">
        {t(lang, 'heroLine')}
      </p>
    </div>
  )
}
