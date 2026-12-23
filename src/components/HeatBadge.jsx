import { classifyHeat, TONE_STYLES } from '../constants'
import IconFor from './IconFor'

export default function HeatBadge({ tempC, feelsLikeC, loading, error }) {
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

  const { label, tone } = classifyHeat(feelsLikeC)
  const styles = TONE_STYLES[tone]

  return (
    <div className={`rounded-2xl ${styles.bg} border border-ink/5 shadow-sm p-6 ring-1 ${styles.ring}`}>
      <div className="flex items-center justify-between mb-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">Feels Like</p>
        <IconFor name="ThermometerSun" className={`w-4 h-4 ${styles.text}`} />
      </div>
      <div className="flex items-baseline gap-1 mb-1">
        <span className={`font-display text-5xl font-extrabold ${styles.text}`}>{feelsLikeC}°</span>
        <span className="text-sm text-ink/40">/ {tempC}° actual</span>
      </div>
      <p className={`text-sm font-semibold ${styles.text}`}>{label}</p>
    </div>
  )
}
