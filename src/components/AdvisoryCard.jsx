import { AlertTriangle } from 'lucide-react'
import IconFor from './IconFor'

export default function AdvisoryCard({ advisory, loading, error, profile }) {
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

  if (error) {
    return (
      <div className="rounded-2xl bg-white border border-ink/5 shadow-sm p-6 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber shrink-0 mt-0.5" />
        <p className="text-sm text-ink/60">
          We couldn't generate personalized advice right now. General guidance: if conditions are
          poor, limit time outdoors, wear a mask if you must go out, and stay hydrated.
        </p>
      </div>
    )
  }

  if (!advisory) return null

  return (
    <div className="rounded-2xl bg-white border border-ink/5 shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display font-bold text-ink">Made for you</h3>
        <span className="text-xs text-ink/40 text-right">
          {profile?.roleLabel} · {profile?.locationLabel}
        </span>
      </div>

      {advisory.seasonNote && (
        <p className="text-xs text-ink/50 mb-2 italic">{advisory.seasonNote}</p>
      )}

      {advisory.combinedRiskNote && (
        <div className="flex items-start gap-2 bg-amber-light border border-amber/20 rounded-xl px-3.5 py-2.5 mb-4">
          <AlertTriangle className="w-4 h-4 text-amber shrink-0 mt-0.5" />
          <p className="text-xs text-amber-700 font-medium leading-snug">{advisory.combinedRiskNote}</p>
        </div>
      )}

      <ul className="space-y-3.5">
        {advisory.recommendations?.map((rec, i) => (
          <li key={i} className="flex items-start gap-3">
            <span className="w-8 h-8 rounded-full bg-teal-light flex items-center justify-center shrink-0">
              <IconFor name={rec.icon} className="w-4 h-4 text-teal-dark" />
            </span>
            <span className="text-sm text-ink/80 leading-snug mt-1.5">{rec.text}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
