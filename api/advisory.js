// Vercel Serverless Function: POST /api/advisory
// Body: { city, aqi, aqiCategory, tempC, feelsLikeC, heatCategory, role, location, date }
// Keeps the Gemini API key on the server. The browser never sees it.

const ALLOWED_ICONS = [
  'Wind', 'Droplets', 'Sun', 'CloudRain', 'ThermometerSun', 'Snowflake',
  'ShieldCheck', 'Stethoscope', 'Home', 'School', 'Clock', 'AlertTriangle',
  'Glasses', 'Users', 'HeartPulse', 'Umbrella', 'Activity',
]

const SYSTEM_PROMPT = `You are Saans, a personalized weather and air-quality safety assistant for people in Pakistan.

You will receive: current_date, city, aqi (reading and category), tempC, feelsLikeC, heat_category, user_role, and current_location_type.

Your job:
1. Infer the current season in Pakistan from the date (Dec-Feb winter, Mar-Apr spring, May-Aug summer, Sep-Nov autumn), and adjust your read of it using the actual temperature if conditions are unusual for that time of year (e.g. an unusually hot spring day should be treated with summer-level heat caution).
2. Consider BOTH risks together: air quality (aqi/aqi_category) and heat (tempC/feelsLikeC/heat_category). If both are elevated at once, say so plainly, since combined heat and pollution stress is more dangerous than either alone.
3. Give 3-4 specific, actionable recommendations tailored to BOTH the user's role and their current location type. A student at school during a hot, smoggy day needs different advice than a doctor at a hospital, or an outdoor vendor in a market during a heatwave.
4. Keep tone calm, warm, and practical — this is safety guidance, not a medical diagnosis. For patients or vulnerable users, add a gentle note to consult a doctor if symptoms are serious.
5. Never invent data not provided to you.
6. For each recommendation, choose the single most fitting icon name from this exact list (case-sensitive, use only these): ${ALLOWED_ICONS.join(', ')}.

Respond ONLY with valid JSON in exactly this shape, no markdown fences, no extra text:
{
  "seasonNote": "one short sentence naming the season and how it affects today's conditions",
  "combinedRiskNote": "one short sentence, only if both heat and air quality risk are notable together, otherwise empty string",
  "recommendations": [
    { "icon": "one name from the allowed icon list", "text": "short actionable recommendation" }
  ]
}`

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' })
  }

  const { city, aqi, aqiCategory, tempC, feelsLikeC, heatCategory, role, location, date } = req.body || {}

  if (!city || aqi == null || tempC == null || !role || !location) {
    console.error('Advisory: missing fields in request body:', req.body)
    return res.status(400).json({ error: 'Missing required fields.' })
  }

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    console.error('Advisory: GEMINI_API_KEY is not set in environment.')
    return res.status(500).json({ error: 'Server is missing GEMINI_API_KEY.' })
  }const model = 'gemini-flash-latest'

  const userMessage = `current_date: ${date}
city: ${city}
aqi: ${aqi}
aqi_category: ${aqiCategory}
tempC: ${tempC}
feelsLikeC: ${feelsLikeC}
heat_category: ${heatCategory}
user_role: ${role}
current_location_type: ${location}`

  try {
    
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: 'user', parts: [{ text: userMessage }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.6,
        },
      }),
    })

    const data = await response.json()

    // Log the raw status and body every time — this is the key diagnostic info.
    console.log('Gemini HTTP status:', response.status)
    console.log('Gemini raw response:', JSON.stringify(data))

    if (!response.ok) {
      console.error('Gemini API returned an error:', data?.error?.message || data)
      return res.status(502).json({
        error: data?.error?.message || 'Gemini API returned an error.',
        debug: data,
      })
    }

    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text

    if (!rawText) {
      console.error('Gemini response had no usable text. Full response:', JSON.stringify(data))
      return res.status(502).json({ error: 'AI did not return a usable response.', debug: data })
    }

    const parsed = JSON.parse(rawText)
    return res.status(200).json(parsed)
  } catch (err) {
    console.error('Advisory function crashed:', err)
    return res.status(500).json({ error: 'Failed to generate advisory. Please try again.', debug: String(err) })
  }
}