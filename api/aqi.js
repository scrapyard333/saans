// Vercel Serverless Function: /api/aqi?city=Karachi
// Keeps the WAQI token on the server. Validates the station is really in
// Pakistan near the asked city; AQI "-"/0/missing is Unknown, never clean air.
import { PAKISTAN_CITIES, validateStation, normalizeAqi } from './_shared.js'
export default async function handler(req, res) {
  const city = (req.query.city || '').trim().slice(0, 60)
  if (!city) return res.status(400).json({ error: 'City is required.' })
  const token = process.env.WAQI_API_TOKEN
  if (!token) return res.status(500).json({ error: 'Server is missing WAQI_API_TOKEN.' })
  const entry = PAKISTAN_CITIES.find(([c]) => c.toLowerCase() === city.toLowerCase())
  const paths = [`feed/${encodeURIComponent(city)}/`]
  if (entry) paths.push(`feed/geo:${entry[1]};${entry[2]}/`)
  for (const path of paths) {
    try {
      const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), 7000)
      const r = await fetch(`https://api.waqi.info/${path}?token=${token}`, { signal: ctrl.signal }).finally(() => clearTimeout(timer))
      const d = await r.json()
      if (d.status !== 'ok') continue
      if (entry) {
        const v = validateStation({ city: entry[0], lat: entry[1], lng: entry[2], data: d.data })
        if (!v) continue
        return res.status(200).json({ city: entry[0], aqi: v.aqi, station: v.station, distanceKm: v.distanceKm, dominantPollutant: d.data.dominentpol || null, pm25: d.data.iaqi?.pm25?.v ?? null, updatedAt: d.data.time?.s || null })
      }
      const aqi = normalizeAqi(d.data.aqi)
      if (aqi == null) continue
      return res.status(200).json({ city: d.data.city?.name || city, aqi, station: d.data.city?.name || null, dominantPollutant: d.data.dominentpol || null, updatedAt: d.data.time?.s || null })
    } catch { /* try next route */ }
  }
  return res.status(404).json({ error: `No live air quality station found for "${city}" in Pakistan right now. Air quality is unknown — take normal precautions.` })
}
