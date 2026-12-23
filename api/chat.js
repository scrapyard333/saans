import { clean, num, callGemini, rateLimited } from './_shared.js'
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' })
  if (rateLimited(req, 15)) return res.status(429).json({ error: 'Too many questions. Please wait a minute.' })
  const b = req.body || {}
  const question = clean(b.question, 300)
  if (!question) return res.status(400).json({ error: 'Question is required.' })
  const ctx = { city: clean(b.city, 60), aqi: num(b.aqi, 0, 1000), feelsLikeC: num(b.feelsLikeC, -30, 75), role: clean(b.role, 60), location: clean(b.location, 60) }
  const text = await callGemini({ json: false, timeoutMs: 9000,
    system: 'You are Saans, a friendly air-quality and heat safety assistant for Pakistan. Answer in 2-4 short sentences using only the context data. Never invent readings. Not a medical diagnosis; suggest a doctor for serious symptoms. Reply in the same language as the question (English or Urdu).',
    user: `Context: ${JSON.stringify(ctx)}\nQuestion: ${question}` })
  if (text) return res.status(200).json({ answer: text.trim().slice(0, 1200), source: 'ai' })
  const a = ctx.aqi
  const answer = a == null ? 'Live air data is unavailable right now. Please check again shortly and take normal precautions: limit time outdoors if the air looks smoggy, wear a mask if needed, and stay hydrated.'
    : a > 200 ? `Air in ${ctx.city || 'your city'} is very unhealthy (AQI ${a}). Stay indoors if possible, keep windows closed, and wear an N95 if you must go out.`
    : a > 100 ? `Air in ${ctx.city || 'your city'} is unhealthy for sensitive people (AQI ${a}). Wear a mask outdoors and keep outdoor time short.`
    : `Air in ${ctx.city || 'your city'} is acceptable today (AQI ${a}). Normal outdoor activity is fine; stay hydrated in the heat.`
  return res.status(200).json({ answer, source: 'fallback' })
}
