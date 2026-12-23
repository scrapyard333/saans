const CITIES = ['Karachi','Lahore','Islamabad','Rawalpindi','Faisalabad','Multan','Peshawar','Quetta','Hyderabad','Sialkot','Gujranwala','Sukkur','Bahawalpur','Sargodha','Mardan','Abbottabad','Gilgit','Skardu','Muzaffarabad','Sheikhupura']
let cache = { at: 0, data: null }
export default async function handler(req, res) {
  const token = process.env.WAQI_API_TOKEN
  if (!token) return res.status(503).json({ error: 'Air quality data is not configured on the server.' })
  if (cache.data && Date.now() - cache.at < 10 * 60 * 1000) {
    res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=1200')
    return res.status(200).json(cache.data)
  }
  const results = await Promise.allSettled(CITIES.map(async city => {
    const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), 7000)
    try {
      const r = await fetch(`https://api.waqi.info/feed/${encodeURIComponent(city)}/?token=${token}`, { signal: ctrl.signal })
      const d = await r.json()
      return { city, aqi: d.status === 'ok' && typeof d.data?.aqi === 'number' ? d.data.aqi : null, station: d.data?.city?.name || null, updatedAt: d.data?.time?.s || null }
    } finally { clearTimeout(timer) }
  }))
  const cities = results.map((r, i) => r.status === 'fulfilled' ? r.value : { city: CITIES[i], aqi: null })
  const payload = { cities, fetchedAt: new Date().toISOString() }
  cache = { at: Date.now(), data: payload }
  res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=1200')
  return res.status(200).json(payload)
}
