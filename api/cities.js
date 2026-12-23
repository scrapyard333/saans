// Pakistan city AQI via WAQI. City-name feed first, geo feed second; every
// station is validated (Pakistan bbox, <=200 km, not foreign) so a nearest
// station in Delhi/Dushanbe/Kashi can never pose as a Pakistani city.
// Cities with no trustworthy station report Unknown honestly. Cached 10 min.
import { PAKISTAN_CITIES, validateStation } from './_shared.js'
let cache = { at: 0, data: null }
async function fetchCity([city, lat, lng], token) {
  for (const path of [`feed/${encodeURIComponent(city)}/`, `feed/geo:${lat};${lng}/`]) {
    try {
      const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), 7000)
      const r = await fetch(`https://api.waqi.info/${path}?token=${token}`, { signal: ctrl.signal }).finally(() => clearTimeout(timer))
      const d = await r.json()
      if (d.status === 'ok') {
        const v = validateStation({ city, lat, lng, data: d.data })
        if (v) return { city, aqi: v.aqi, station: v.station, distanceKm: v.distanceKm, updatedAt: d.data.time?.s || null, pm25: d.data.iaqi?.pm25?.v ?? null }
      }
    } catch { /* try next route */ }
  }
  return { city, aqi: null, station: null, distanceKm: null, updatedAt: null }
}
export default async function handler(req, res) {
  const token = process.env.WAQI_API_TOKEN
  if (!token) return res.status(503).json({ error: 'Air quality data is not configured on the server.' })
  if (cache.data && Date.now() - cache.at < 10 * 60 * 1000) {
    res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=1200')
    return res.status(200).json(cache.data)
  }
  const cities = await Promise.all(PAKISTAN_CITIES.map(c => fetchCity(c, token)))
  const payload = { cities, fetchedAt: new Date().toISOString(), reporting: cities.filter(c => c.aqi != null).length, total: cities.length }
  cache = { at: Date.now(), data: payload }
  res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=1200')
  return res.status(200).json(payload)
}
