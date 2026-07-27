import { Wind, ThermometerSun } from 'lucide-react'

const AQI_SCALE = [
  { range: '0–50', label: 'Good', tone: 'good', note: 'Air quality is satisfactory, poses little or no risk.' },
  { range: '51–100', label: 'Moderate', tone: 'moderate', note: 'Acceptable, but a risk for unusually sensitive people.' },
  { range: '101–150', label: 'Unhealthy for Sensitive Groups', tone: 'sensitive', note: 'Children, elderly, and those with respiratory issues should limit outdoor exertion.' },
  { range: '151–200', label: 'Unhealthy', tone: 'unhealthy', note: 'Everyone may begin to experience health effects.' },
  { range: '201–300', label: 'Very Unhealthy', tone: 'very-unhealthy', note: 'Health alert — everyone may experience more serious effects.' },
  { range: '301+', label: 'Hazardous', tone: 'hazardous', note: 'Health warning of emergency conditions for the entire population.' },
]

const HEAT_SCALE = [
  { range: 'Below 25°C', label: 'Comfortable', tone: 'good' },
  { range: '25–34°C', label: 'Warm', tone: 'moderate' },
  { range: '35–40°C', label: 'Hot — Take Care', tone: 'sensitive' },
  { range: '41–47°C', label: 'Extreme Heat', tone: 'unhealthy' },
  { range: '48°C+', label: 'Dangerous Heat', tone: 'hazardous' },
]

const TONE_DOT = {
  good: 'bg-teal',
  moderate: 'bg-amber',
  sensitive: 'bg-amber-600',
  unhealthy: 'bg-danger',
  'very-unhealthy': 'bg-danger',
  hazardous: 'bg-danger',
}

function ScaleTable({ rows }) {
  return (
    <div className="rounded-2xl bg-white border border-ink/5 shadow-sm divide-y divide-ink/5">
      {rows.map((row) => (
        <div key={row.label} className="flex items-start gap-3 p-4">
          <span className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${TONE_DOT[row.tone]}`} />
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-sm font-semibold text-ink">{row.label}</span>
              <span className="text-xs text-ink/40">{row.range}</span>
            </div>
            {row.note && <p className="text-xs text-ink/50 mt-0.5">{row.note}</p>}
          </div>
        </div>
      ))}
    </div>
  )
}

export default function Insights() {
  return (
    <div className="max-w-3xl mx-auto px-5 py-8 space-y-8 animate-fadeUp">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink mb-1">Understanding the numbers</h1>
        <p className="text-ink/50 text-sm">What the readings on your dashboard actually mean.</p>
      </div>

      <section>
        <div className="flex items-center gap-2 mb-3">
          <Wind className="w-4 h-4 text-teal" />
          <h2 className="font-display font-semibold text-ink">Air Quality Index (AQI)</h2>
        </div>
        <p className="text-sm text-ink/60 mb-4 leading-relaxed">
          AQI measures how polluted the air currently is, based on particulate matter and other
          pollutants. Saans pulls this live from monitoring stations near your city.
        </p>
        <ScaleTable rows={AQI_SCALE} />
      </section>

      <section>
        <div className="flex items-center gap-2 mb-3">
          <ThermometerSun className="w-4 h-4 text-amber" />
          <h2 className="font-display font-semibold text-ink">Feels-Like Temperature</h2>
        </div>
        <p className="text-sm text-ink/60 mb-4 leading-relaxed">
          This combines actual temperature with humidity to estimate how hot it truly feels on
          your body — often more dangerous than the raw temperature alone, especially in humid
          coastal cities like Karachi.
        </p>
        <ScaleTable rows={HEAT_SCALE} />
      </section>

      <section className="rounded-2xl bg-teal-light border border-teal/10 p-5">
        <h3 className="font-display font-semibold text-teal-dark mb-2 text-sm">Why both matter together</h3>
        <p className="text-xs text-ink/60 leading-relaxed">
          Heat and poor air quality often compound each other — hot, stagnant air traps pollutants
          closer to the ground, and heat stress makes your body more vulnerable to respiratory
          irritation. This is why Saans' AI advisory looks at both together, not as separate numbers.
        </p>
      </section>
    </div>
  )
}
