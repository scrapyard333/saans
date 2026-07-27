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
