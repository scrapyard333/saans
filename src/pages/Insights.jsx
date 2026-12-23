import { Wind, ThermometerSun, MapPin } from 'lucide-react'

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

const SEASONS = [
  {
    name: 'Winter',
    range: 'December – February',
    tone: 'moderate',
    overview: 'Cold, dry air across the north and plains; smog becomes a serious hazard in Punjab as cool, still air traps pollution close to the ground.',
    regions: [
      { area: 'Lahore, Punjab plains', detail: 'Thick smog is the defining hazard — visibility can drop for days. Morning fog combined with crop-burning smoke pushes AQI to hazardous levels. Many schools and flights are delayed by fog.' },
      { area: 'Karachi & coast', detail: 'Mild, dry, and pleasant — Karachi\'s "best" season. Humidity drops, temperatures stay comfortable, air quality is relatively better than inland cities.' },
      { area: 'Islamabad / KPK foothills', detail: 'Cold with occasional frost; nearby hill stations see snowfall. Heating smoke from wood/coal adds to local air pollution.' },
      { area: 'Northern areas (Gilgit-Baltistan)', detail: 'Heavy snowfall, sub-zero temperatures, many mountain roads close entirely for the season.' },
    ],
    survival: 'People shift to indoor/covered activity during peak smog hours, use masks during commutes in Punjab, and rely on layered clothing and heating in the north.',
  },
  {
    name: 'Spring',
    range: 'March – April',
    tone: 'good',
    overview: 'A short, mild transition — generally the most comfortable stretch of the year before summer heat builds.',
    regions: [
      { area: 'Punjab & KPK', detail: 'Pleasant temperatures, blooming season, though pollen can affect allergy-sensitive individuals.' },
      { area: 'Karachi', detail: 'Warming quickly, humidity starting to build back up ahead of summer.' },
      { area: 'Northern areas', detail: 'Snowmelt begins; mountain roads reopen, tourism season starts.' },
    ],
    survival: 'A brief window most people use for outdoor activity and travel before the extreme heat of summer sets in.',
  },
  {
    name: 'Summer',
    range: 'May – August',
    tone: 'unhealthy',
    overview: 'Extreme heat dominates, especially across the plains — this is when heatstroke risk is highest nationally.',
    regions: [
      { area: 'Multan, Jacobabad, Sindh interior', detail: 'Among the hottest places on Earth in peak summer, regularly exceeding 45–50°C. Heatstroke and dehydration are serious, real risks, especially for outdoor workers.' },
      { area: 'Karachi', detail: 'High humidity makes the "feels-like" temperature far worse than the actual reading — a defining coastal risk.' },
      { area: 'Islamabad / KPK', detail: 'Hot but somewhat milder than the plains; monsoon rains begin arriving by late summer.' },
      { area: 'Northern areas', detail: 'Mild and pleasant — this is peak tourist season specifically because the north escapes the plains\' heat.' },
    ],
    survival: 'Avoiding midday outdoor exposure, constant hydration, loose light clothing, and load-shedding-aware cooling planning are standard adaptations — this is exactly where Saans\' heat guidance matters most.',
  },
  {
    name: 'Monsoon / Autumn',
    range: 'September – November',
    tone: 'sensitive',
    overview: 'Monsoon rains taper off into a short, often-overlooked autumn before winter smog returns.',
    regions: [
      { area: 'Punjab', detail: 'Post-monsoon humidity lingers, then crop-residue burning begins in late autumn — this is when Lahore\'s smog season effectively starts building.' },
      { area: 'Sindh & Karachi', detail: 'Monsoon can bring urban flooding risk in low-lying areas; humidity remains high into early autumn.' },
      { area: 'Northern areas', detail: 'A brief, beautiful autumn foliage season before winter snow returns.' },
    ],
    survival: 'People stay alert to flash flooding in monsoon-heavy regions, and Punjab residents begin the seasonal shift toward smog precautions as air quality starts declining.',
  },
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

function SeasonCard({ season }) {
  return (
    <div className="rounded-2xl bg-white border border-ink/5 shadow-sm overflow-hidden">
      <div className="p-5 border-b border-ink/5">
        <div className="flex items-center gap-2 mb-1">
          <span className={`w-2.5 h-2.5 rounded-full ${TONE_DOT[season.tone]}`} />
          <h3 className="font-display font-bold text-ink">{season.name}</h3>
          <span className="text-xs text-ink/40">{season.range}</span>
        </div>
        <p className="text-sm text-ink/60 leading-relaxed">{season.overview}</p>
      </div>
      <div className="divide-y divide-ink/5">
        {season.regions.map((r) => (
          <div key={r.area} className="p-4 flex items-start gap-2.5">
            <MapPin className="w-3.5 h-3.5 text-teal shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-ink mb-0.5">{r.area}</p>
              <p className="text-xs text-ink/55 leading-relaxed">{r.detail}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="p-4 bg-teal-light/50">
        <p className="text-xs text-teal-dark leading-relaxed">
          <span className="font-semibold">How people cope: </span>{season.survival}
        </p>
      </div>
    </div>
  )
}

export default function Insights() {
  return (
    <div className="max-w-3xl mx-auto px-5 py-8 space-y-10 animate-fadeUp">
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

      <section>
        <div className="mb-4">
          <h2 className="font-display font-semibold text-ink mb-1">Pakistan's seasons, region by region</h2>
          <p className="text-sm text-ink/60 leading-relaxed">
            Conditions in Pakistan swing dramatically by region and time of year. This is exactly
            why Saans reasons about season, city, and your situation together, rather than
            treating one AQI number the same everywhere.
          </p>
        </div>
        <div className="space-y-5">
          {SEASONS.map((s) => <SeasonCard key={s.name} season={s} />)}
        </div>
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
