// Vercel Serverless Function: /api/weather?city=Karachi
// Keeps the OpenWeatherMap key on the server. The browser never sees it.

export default async function handler(req, res) {
  const city = (req.query.city || '').trim()

  if (!city) {
    return res.status(400).json({ error: 'City is required.' })
  }

  const apiKey = process.env.OPENWEATHER_API_KEY
  if (!apiKey) {
    return res.status(500).json({ error: 'Server is missing OPENWEATHER_API_KEY.' })
  }

  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)},PK&units=metric&appid=${apiKey}`
    const response = await fetch(url)
    const data = await response.json()

    if (Number(data.cod) !== 200) {
      return res.status(404).json({
        error: `No weather data found for "${city}". Try a nearby major city.`,
      })
    }

    return res.status(200).json({
      city: data.name,
      tempC: Math.round(data.main.temp),
      feelsLikeC: Math.round(data.main.feels_like),
      humidity: data.main.humidity,
      condition: data.weather?.[0]?.main || null,
    })
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch weather data. Please try again.' })
  }
}
