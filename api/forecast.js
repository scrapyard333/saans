export default async function handler(req, res) {
  const city = (req.query.city || '').trim().slice(0, 60)
  if (!city) return res.status(400).json({ error: 'City is required.' })
  const apiKey = process.env.OPENWEATHER_API_KEY
  if (!apiKey) return res.status(503).json({ error: 'Forecast is not configured on the server.' })
  try {
    const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), 8000)
    const r = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)},PK&units=metric&cnt=16&appid=${apiKey}`, { signal: ctrl.signal }).finally(() => clearTimeout(timer))
    const data = await r.json()
    if (Number(data.cod) !== 200) return res.status(404).json({ error: `No forecast found for "${city}".` })
    const slots = (data.list || []).map(s => ({ time: s.dt_txt, tempC: Math.round(s.main.temp), feelsLikeC: Math.round(s.main.feels_like), humidity: s.main.humidity, condition: s.weather?.[0]?.main || null, pop: s.pop ?? 0, windKmh: Math.round((s.wind?.speed || 0) * 3.6) }))
    res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=3600')
    return res.status(200).json({ city: data.city?.name || city, slots })
  } catch { return res.status(502).json({ error: 'Could not load forecast. Please try again.' }) }
}
