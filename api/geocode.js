// Vercel Serverless Function: /api/geocode?lat=...&lon=...
// Reverse-geocodes GPS coordinates to a city name using OpenWeatherMap's
// free Geocoding API. Reuses the same key as the weather function.

export default async function handler(req, res) {
  const { lat, lon } = req.query

  if (!lat || !lon) {
    return res.status(400).json({ error: 'lat and lon are required.' })
  }

  const apiKey = process.env.OPENWEATHER_API_KEY
  if (!apiKey) {
    return res.status(500).json({ error: 'Server is missing OPENWEATHER_API_KEY.' })
  }

  try {
    const url = `https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${apiKey}`
    const response = await fetch(url)
    const data = await response.json()

    if (!Array.isArray(data) || data.length === 0) {
      return res.status(404).json({ error: 'Could not determine your city from this location.' })
    }

    return res.status(200).json({
      city: data[0].name,
      country: data[0].country,
    })
  } catch (err) {
    return res.status(500).json({ error: 'Failed to reverse-geocode your location. Please try again.' })
  }
}
