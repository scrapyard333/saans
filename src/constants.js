export const QUICK_CITIES = [
  'Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad',
  'Multan', 'Peshawar', 'Quetta', 'Hyderabad', 'Sialkot',
  'Gujranwala', 'Sukkur', 'Bahawalpur', 'Sargodha', 'Mardan',
  'Abbottabad', 'Gilgit', 'Skardu', 'Muzaffarabad', 'Sheikhupura',
]

export const ROLES = [
  { id: 'student', label: 'Student', icon: 'GraduationCap' },
  { id: 'office', label: 'Office Professional', icon: 'Briefcase' },
  { id: 'business', label: 'Business Owner', icon: 'Store' },
  { id: 'doctor', label: 'Doctor / Healthcare Worker', icon: 'Stethoscope' },
  { id: 'patient', label: 'Patient / Vulnerable Person', icon: 'HeartPulse' },
  { id: 'outdoor', label: 'Outdoor Worker', icon: 'HardHat' },
  { id: 'other', label: 'Other', icon: 'User' },
]

export const LOCATIONS = [
  { id: 'home', label: 'Home', icon: 'Home' },
  { id: 'office', label: 'Office', icon: 'Building2' },
  { id: 'school', label: 'School', icon: 'School' },
  { id: 'hospital', label: 'Hospital', icon: 'Hospital' },
  { id: 'market', label: 'Market / Outdoors', icon: 'ShoppingBag' },
  { id: 'playground', label: 'Playground / Exercising', icon: 'Dumbbell' },
  { id: 'other', label: 'Other', icon: 'MapPin' },
]

// Maps a raw AQI number to a category name, and a Tailwind color group.
// Scale follows the standard US EPA AQI bands used by WAQI.
export function classifyAqi(aqi) {
  if (aqi == null || isNaN(aqi)) return { label: 'Unknown', tone: 'neutral' }
  if (aqi <= 50) return { label: 'Good', tone: 'good' }
  if (aqi <= 100) return { label: 'Moderate', tone: 'moderate' }
  if (aqi <= 150) return { label: 'Unhealthy for Sensitive Groups', tone: 'sensitive' }
  if (aqi <= 200) return { label: 'Unhealthy', tone: 'unhealthy' }
  if (aqi <= 300) return { label: 'Very Unhealthy', tone: 'very-unhealthy' }
  return { label: 'Hazardous', tone: 'hazardous' }
}

// Maps a temperature (°C, feels-like) to a heat risk category.
// Thresholds tuned for Pakistan's summer extremes (e.g. Multan, Jacobabad).
export function classifyHeat(feelsLikeC) {
  if (feelsLikeC == null || isNaN(feelsLikeC)) return { label: 'Unknown', tone: 'neutral' }
  if (feelsLikeC < 25) return { label: 'Comfortable', tone: 'good' }
  if (feelsLikeC < 35) return { label: 'Warm', tone: 'moderate' }
  if (feelsLikeC < 41) return { label: 'Hot — Take Care', tone: 'sensitive' }
  if (feelsLikeC < 48) return { label: 'Extreme Heat', tone: 'unhealthy' }
  return { label: 'Dangerous Heat', tone: 'hazardous' }
}

export const TONE_STYLES = {
  good:            { bg: 'bg-teal-light',  text: 'text-teal-dark',  ring: 'ring-teal/30' },
  moderate:        { bg: 'bg-amber-light', text: 'text-amber-600',  ring: 'ring-amber/30' },
  sensitive:       { bg: 'bg-amber-light', text: 'text-amber-700',  ring: 'ring-amber/40' },
  unhealthy:       { bg: 'bg-danger-light',text: 'text-danger',     ring: 'ring-danger/30' },
  'very-unhealthy':{ bg: 'bg-danger-light',text: 'text-danger',     ring: 'ring-danger/40' },
  hazardous:       { bg: 'bg-danger-light',text: 'text-danger',     ring: 'ring-danger/50' },
  neutral:         { bg: 'bg-gray-100',    text: 'text-gray-500',   ring: 'ring-gray/20' },
}

// --- Personal Health Risk Score (0-100, higher = riskier) ---
const ROLE_WEIGHT = { student: 6, office: 0, business: 2, doctor: 3, patient: 18, outdoor: 14, other: 0 }
const LOCATION_WEIGHT = { home: -6, office: -4, school: 4, hospital: 2, market: 10, playground: 12, other: 0 }
export function healthRiskScore({ aqi, feelsLikeC, roleId, locationId } = {}) {
  if (aqi != null && !(Number.isFinite(aqi) && aqi >= 1)) aqi = null
  if (aqi == null && feelsLikeC == null) return null
  const estimated = aqi == null || feelsLikeC == null
  let score = 0
  if (aqi != null) score += Math.min(60, (aqi / 300) * 60)
  if (feelsLikeC != null) score += feelsLikeC <= 25 ? 0 : Math.min(28, (feelsLikeC - 25) * 1.4)
  score += ROLE_WEIGHT[roleId] ?? 0
  score += LOCATION_WEIGHT[locationId] ?? 0
  score = Math.max(0, Math.min(100, Math.round(score)))
  const band = score < 25 ? { label: 'Low', tone: 'good' }
    : score < 50 ? { label: 'Moderate', tone: 'moderate' }
    : score < 70 ? { label: 'High', tone: 'sensitive' }
    : score < 85 ? { label: 'Very High', tone: 'unhealthy' }
    : { label: 'Extreme', tone: 'hazardous' }
  return { score, ...band, estimated }
}

export function protectionGuide({ aqi, feelsLikeC, roleId } = {}) {
  const a = (aqi != null && Number.isFinite(aqi) && aqi >= 1) ? aqi : null, f = feelsLikeC ?? null
  // Missing AQI is unknown, never "no mask / acceptable": precaution wording.
  const mask = a == null ? 'Live AQI unknown — precaution: sensitive people, children and elders should wear a mask outdoors'
    : a <= 50 ? 'No mask needed' : a <= 100 ? 'Mask optional; sensitive people should wear one'
    : a <= 200 ? 'Wear a well-fitted N95/KN95 outdoors' : 'N95/KN95 essential — avoid going out if possible'
  const indoor = a == null ? 'AQI unknown — keep outdoor time moderate until a live reading returns'
    : a <= 100 && (f == null || f < 41) ? 'Outdoor activity is OK with normal care'
    : a <= 200 && (f == null || f < 48) ? 'Prefer indoors; keep outdoor time short'
    : 'Stay indoors; keep windows closed, run a purifier/fan if available'
  const schoolWork = (a != null && a > 300) || (f != null && f >= 48) ? 'Consider closing / working from home today'
    : (a != null && a > 200) || (f != null && f >= 43) ? 'Shorten outdoor periods; move activities indoors'
    : a == null ? 'School/work can continue, but check AQI again before outdoor periods'
    : 'School/work can continue with precautions'
  const hydration = f != null && f >= 41 ? 'Drink water every 20–30 minutes; watch for dizziness'
    : f != null && f >= 35 ? 'Carry water and drink regularly' : 'Normal hydration'
  const vulnerable = roleId === 'patient' ? 'Keep medicines handy; consult your doctor if symptoms worsen.' : null
  return { mask, indoor, schoolWork, hydration, vulnerable }
}

export function fallbackAdvisory({ city, aqi, feelsLikeC, role, location } = {}) {
  const a = aqi, f = feelsLikeC
  const recs = []
  if (a != null && a > 200) recs.push({ icon: 'ShieldCheck', text: `Air in ${city || 'your city'} is very unhealthy. Stay indoors, keep windows closed and wear an N95 if you must go out.` })
  else if (a != null && a > 100) recs.push({ icon: 'ShieldCheck', text: 'Wear a well-fitted mask outdoors and keep outdoor time short, especially if you are sensitive.' })
  else if (a != null) recs.push({ icon: 'Wind', text: 'Air quality is acceptable today. Normal outdoor activity is fine.' })
  else recs.push({ icon: 'AlertTriangle', text: 'Live AQI is unavailable right now, so the air cannot be called safe. Precaution: sensitive people, children and elders should wear a mask outdoors and keep outdoor time moderate until a reading returns.' })
  if (f != null && f >= 43) recs.push({ icon: 'ThermometerSun', text: 'Extreme heat: avoid midday sun, rest in shade and drink water every 20–30 minutes.' })
  else if (f != null && f >= 35) recs.push({ icon: 'Droplets', text: 'It feels hot — carry water, wear light clothing and take shade breaks.' })
  recs.push({ icon: 'Home', text: `Plan your time at ${location || 'your location'} around the cleanest, coolest hours (early morning/evening).` })
  if (role && /patient|vulnerable/i.test(role)) recs.push({ icon: 'HeartPulse', text: 'Keep your medicines handy and consult a doctor if breathing feels harder than usual.' })
  return {
    seasonNote: 'Instant safety guidance based on today’s live readings.',
    combinedRiskNote: a != null && a > 150 && f != null && f >= 41 ? 'Heat and pollution together are extra stressful — take both seriously today.' : '',
    recommendations: recs.slice(0, 4),
    source: 'fallback',
  }
}

export function bestTimeSlots(slots = [], aqi) {
  return slots.map(s => {
    const hour = s.time ? new Date(String(s.time).replace(' ', 'T')).getHours() : 12
    const heatPenalty = s.feelsLikeC == null ? 0 : Math.max(0, (s.feelsLikeC - 26) * 2.6) + Math.max(0, (18 - s.feelsLikeC) * 0.8)
    const rainPenalty = (s.pop ?? 0) * 26 + (/rain|storm|drizzle/i.test(s.condition || '') ? 10 : 0)
    const humidityPenalty = s.humidity == null ? 0 : Math.max(0, (s.humidity - 65) * 0.25)
    const windBonus = s.windKmh == null ? 0 : Math.min(8, s.windKmh * 0.35) // breeze disperses pollution
    const aqiPenalty = aqi == null ? 0 : Math.min(38, aqi / 8)
    const hourPenalty = hour >= 11 && hour <= 16 ? 12 : hour >= 5 && hour <= 8 ? -6 : hour >= 18 && hour <= 21 ? -4 : hour < 5 ? 6 : 0
    const score = Math.max(0, Math.min(100, Math.round(100 - heatPenalty - rainPenalty - humidityPenalty - aqiPenalty - hourPenalty + windBonus)))
    return { ...s, score }
  }).sort((x, y) => y.score - x.score)
}
