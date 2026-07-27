import { PhoneCall } from 'lucide-react'
import { classifyAqi, classifyHeat } from '../constants'

const HELPLINES = [
  { name: 'Rescue 1122 (Emergency)', number: '1122' },
  { name: 'Edhi Ambulance', number: '115' },
  { name: 'Al-Khidmat Ambulance', number: '1030' },
]

export default function EmergencyBanner({ aqi, feelsLikeC }) {
  const aqiTone = classifyAqi(aqi).tone
  const heatTone = classifyHeat(feelsLikeC).tone

  const isSevere =
    aqiTone === 'very-unhealthy' || aqiTone === 'hazardous' ||
    heatTone === 'unhealthy' || heatTone === 'hazardous'

  if (!isSevere) return null

  return (
    <div className="rounded-2xl bg-danger text-white p-5 shadow-sm">
      <div className="flex items-start gap-3 mb-3">
        <PhoneCall className="w-5 h-5 shrink-0 mt-0.5" />
        <div>
          <p className="font-display font-bold text-sm mb-0.5">Conditions are severe right now</p>
          <p className="text-xs text-white/85 leading-relaxed">
            If you or someone nearby is experiencing breathing difficulty, heat stroke symptoms,
            or feels unwell, don't wait — reach out immediately.
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {HELPLINES.map((h) => (
          <a
            key={h.number}
            href={`tel:${h.number}`}
            className="flex items-center gap-1.5 bg-white/15 hover:bg-white/25 transition-colors px-3 py-1.5 rounded-full text-xs font-semibold"
          >
            {h.name}: {h.number}
          </a>
        ))}
      </div>
    </div>
  )
}
