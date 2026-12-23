// Vercel Serverless Function: /api/aqi?city=Karachi
// Keeps the WAQI token on the server. The browser never sees it.

export default async function handler(req, res) {
  const city = (req.query.city || '').trim()

  if (!city) {
    return res.status(400).json({ error: 'City is required.' })
  }

  const token = process.env.WAQI_API_TOKEN
  if (!token) {
    return res.status(500).json({ error: 'Server is missing WAQI_API_TOKEN.' })
  }

  try {
    const url = `https://api.waqi.info/feed/${encodeURIComponent(city)}/?token=${token}`
    const response = await fetch(url)
    const data = await response.json()

    if (data.status !== 'ok') {
      return res.status(404).json({
        error: `No live air quality station found for "${city}". Try a nearby major city.`,
      })
    }

    return res.status(200).json({
      city: data.data.city?.name || city,
      aqi: data.data.aqi,
      dominantPollutant: data.data.dominentpol || null,
      updatedAt: data.data.time?.s || null,
    })
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch air quality data. Please try again.' })
  }
}
