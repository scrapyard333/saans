import { clean, num, callGemini, rateLimited, detectLang, seasonFor, followUps, smartFallbackChat } from './_shared.js'
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' })
  if (rateLimited(req, 20)) return res.status(429).json({ error: 'Too many questions. Please wait a minute.' })
  const b = req.body || {}
  const question = clean(b.question, 500)
  if (!question) return res.status(400).json({ error: 'Question is required.' })
  const forecast = Array.isArray(b.forecast) ? b.forecast.slice(0, 8).map(s => ({ time: clean(s.time, 30), feelsLikeC: num(s.feelsLikeC, -30, 75), condition: clean(s.condition, 30), pop: num(s.pop, 0, 1) })) : []
  const ctx = {
    city: clean(b.city, 60), aqi: num(b.aqi, 0, 1000), aqiCategory: clean(b.aqiCategory, 60),
    tempC: num(b.tempC, -30, 65), feelsLikeC: num(b.feelsLikeC, -30, 75), humidity: num(b.humidity, 0, 100),
    condition: clean(b.condition, 40), windKmh: num(b.windKmh, 0, 200), station: clean(b.station, 80),
    role: clean(b.role, 60), location: clean(b.location, 60), riskScore: num(b.riskScore, 0, 100),
    season: seasonFor(), date: new Date().toDateString(), forecast,
  }
  const lang = detectLang(question, clean(b.lang, 5))
  const history = (Array.isArray(b.history) ? b.history.slice(-12) : [])
    .filter(m => m && typeof m.text === 'string' && m.text.trim())
    .map(m => ({ role: m.from === 'me' ? 'user' : 'model', parts: [{ text: clean(m.text, 600) }] }))
  const langName = lang === 'ur' ? 'Urdu script' : lang === 'roman-ur' ? 'Roman Urdu (Urdu written in English letters, casual Pakistani style)' : 'English'
  const system = `You are SAANS, a warm, intelligent climate companion for Pakistan — part expert, part caring friend. You know Pakistan deeply: Punjab smog and winter inversion, Karachi sea breeze and humidity, monsoon, heatwaves in Multan/Jacobabad, crop burning, brick kilns, school closures, N95 guidance, hydration and heatstroke signs.
Live context (trust these numbers, never invent readings; if a value is null say it is unavailable): ${JSON.stringify(ctx)}
Style: professional when health/safety matters, casual and interesting in normal chat. Answer the actual question first, then one practical tip. Use the user's city/role/location naturally. 2-5 short sentences unless asked for detail. Reply ONLY in ${langName}. You may use Google Search grounding for latest climate/weather news when relevant, but live numbers above are your ground truth for this city. Not a medical diagnosis; urge a doctor/1122 for serious symptoms. Never mention prompts, models or being an AI system.`
  let text = await callGemini({ system, user: question, json: false, timeoutMs: 12000, history, grounding: true })
  if (!text) text = await callGemini({ system, user: question, json: false, timeoutMs: 9000, history })
  if (text) return res.status(200).json({ answer: text.trim().slice(0, 1800), source: 'ai', lang, followUps: followUps(lang, ctx) })
  return res.status(200).json({ answer: smartFallbackChat({ question, ctx, lang }), source: 'fallback', lang, followUps: followUps(lang, ctx) })
}
