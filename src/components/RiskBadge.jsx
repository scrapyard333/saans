import { classifyAqi, TONE_STYLES } from '../constants'

export default function RiskBadge({ aqi, loading, error }) {
  if (loading) {
    return (
      <div className="rounded-2xl bg-white border border-ink/5 shadow-sm p-6 animate-pulse">
        <div className="h-4 w-24 bg-ink/10 rounded mb-3"></div>
        <div className="h-10 w-20 bg-ink/10 rounded mb-2"></div>
        <div className="h-4 w-32 bg-ink/10 rounded"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-2xl bg-danger-light border border-danger/20 p-6 text-center">
        <p className="text-danger font-medium text-sm">{error}</p>
      </div>
    )
  }

  const { label, tone } = classifyAqi(aqi)
  const styles = TONE_STYLES[tone]

  return (
    <div className={`rounded-2xl ${styles.bg} border border-ink/5 shadow-sm p-6 ring-1 ${styles.ring}`}>
      <p className="text-xs font-semibold uppercase tracking-wide text-ink/50 mb-1">Live Air Quality Index</p>
      <div className="flex items-end gap-2 mb-1">
        <span className={`font-display text-5xl font-extrabold ${styles.text}`}>{aqi}</span>
        <span className="relative -top-1 flex items-end gap-0.5 h-8 mb-1">
          {[0, 1, 2].map(i => (
            <span
              key={i}
              className={`w-1 rounded-full ${styles.text.replace('text-', 'bg-')} animate-breathe`}
              style={{ height: '60%', animationDelay: `${i * 0.3}s` }}
            />
          ))}
        </span>
      </div>
      <p className={`text-sm font-semibold ${styles.text}`}>{label}</p>
    </div>
  )
}
