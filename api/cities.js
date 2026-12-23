// Pakistan city AQI via WAQI geo feed (nearest station to city centre),
// which covers far more cities than name search. Cached 10 minutes.
const CITIES = [
  ['Karachi',24.86,67.00],['Lahore',31.55,74.34],['Islamabad',33.72,73.04],['Rawalpindi',33.60,73.04],
  ['Faisalabad',31.45,73.13],['Multan',30.16,71.52],['Peshawar',34.01,71.58],['Quetta',30.18,66.99],
  ['Hyderabad',25.38,68.37],['Sialkot',32.49,74.53],['Gujranwala',32.16,74.19],['Sukkur',27.71,68.85],
  ['Bahawalpur',29.40,71.68],['Sargodha',32.08,72.67],['Mardan',34.20,72.05],['Abbottabad',34.15,73.22],
  ['Gilgit',35.92,74.31],['Skardu',35.30,75.63],['Muzaffarabad',34.37,73.47],['Sheikhupura',31.71,73.98],
]
let cache = { at: 0, data: null }
async function fetchCity([city, lat, lng], token) {
  for (const path of [`feed/geo:${lat};${lng}/`, `feed/${encodeURIComponent(city)}/`]) {
    try {
      const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), 7000)
      const r = await fetch(`https://api.waqi.info/${path}?token=${token}`, { signal: ctrl.signal }).finally(() => clearTimeout(timer))
      const d = await r.json()
      if (d.status === 'ok' && typeof d.data?.aqi === 'number')
        return { city, aqi: d.data.aqi, station: d.data.city?.name || null, updatedAt: d.data.time?.s || null, pm25: d.data.iaqi?.pm25?.v ?? null }
    } catch { /* try next route */ }
  }
  return { city, aqi: null, station: null, updatedAt: null }
}
export default async function handler(req, res) {
  const token = process.env.WAQI_API_TOKEN
  if (!token) return res.status(503).json({ error: 'Air quality data is not configured on the server.' })
  if (cache.data && Date.now() - cache.at < 10 * 60 * 1000) {
    res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=1200')
    return res.status(200).json(cache.data)
  }
  const cities = await Promise.all(CITIES.map(c => fetchCity(c, token)))
  const payload = { cities, fetchedAt: new Date().toISOString(), reporting: cities.filter(c => c.aqi != null).length, total: cities.length }
  cache = { at: Date.now(), data: payload }
  res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=1200')
  return res.status(200).json(payload)
}
