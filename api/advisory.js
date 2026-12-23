import { clean, num, fallbackAdvisory, validateAdvisory, callGemini, rateLimited, ALLOWED_ICONS } from './_shared.js'
const SYSTEM = `You are Saans, a personalised weather and air-quality safety assistant for Pakistan. Use ONLY the data given. Consider AQI and heat together. Give 3-4 actionable recommendations tailored to role and location. Calm, warm, practical; not a medical diagnosis. Icons only from: ${ALLOWED_ICONS.join(', ')}. Respond ONLY JSON: {"seasonNote":"...","combinedRiskNote":"... or empty","recommendations":[{"icon":"...","text":"..."}]}`
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' })
  if (rateLimited(req)) return res.status(429).json({ error: 'Too many requests. Please wait a minute.' })
  const b = req.body || {}
  const input = { city: clean(b.city, 60), aqi: num(b.aqi, 0, 1000), tempC: num(b.tempC, -30, 65), feelsLikeC: num(b.feelsLikeC, -30, 75), role: clean(b.role, 60), location: clean(b.location, 60), date: clean(b.date, 40) }
  if (!input.city || !input.role || !input.location || (input.aqi == null && input.feelsLikeC == null))
    return res.status(400).json({ error: 'Missing or invalid fields.' })
  const fallback = fallbackAdvisory(input)
  const text = await callGemini({ system: SYSTEM, user: JSON.stringify(input), timeoutMs: 7000 })
  if (text) {
    try { const valid = validateAdvisory(JSON.parse(text)); if (valid) return res.status(200).json(valid) } catch { /* fallback below */ }
  }
  return res.status(200).json(fallback)
}
