// Shared server helpers (underscore file = not a route on Vercel).
export const ALLOWED_ICONS = ['Wind','Droplets','Sun','CloudRain','ThermometerSun','Snowflake','ShieldCheck','Stethoscope','Home','School','Clock','AlertTriangle','Glasses','Users','HeartPulse','Umbrella','Activity']
export const clean = (v, max = 80) => typeof v === 'string' ? v.replace(/[<>\n\r]/g, ' ').trim().slice(0, max) : ''
export const num = (v, min, max) => { const n = Number(v); return Number.isFinite(n) && n >= min && n <= max ? n : null }

export function fallbackAdvisory({ city, aqi, feelsLikeC, role, location }) {
  const recs = []
  if (aqi != null && aqi > 200) recs.push({ icon: 'ShieldCheck', text: `Air in ${city} is very unhealthy. Stay indoors, keep windows closed and wear an N95 if you must go out.` })
  else if (aqi != null && aqi > 100) recs.push({ icon: 'ShieldCheck', text: 'Wear a well-fitted mask outdoors and keep outdoor time short, especially if you are sensitive.' })
  else if (aqi != null) recs.push({ icon: 'Wind', text: 'Air quality is acceptable today. Normal outdoor activity is fine.' })
  else recs.push({ icon: 'AlertTriangle', text: 'Live air data is unavailable right now — check again shortly and take normal precautions.' })
  if (feelsLikeC != null && feelsLikeC >= 43) recs.push({ icon: 'ThermometerSun', text: 'Extreme heat: avoid midday sun, rest in shade and drink water every 20–30 minutes.' })
  else if (feelsLikeC != null && feelsLikeC >= 35) recs.push({ icon: 'Droplets', text: 'It feels hot — carry water, wear light clothing and take shade breaks.' })
  recs.push({ icon: 'Home', text: `Plan your time at ${location || 'your location'} around the cleanest, coolest hours (early morning/evening).` })
  if (/patient|vulnerable/i.test(role || '')) recs.push({ icon: 'HeartPulse', text: 'Keep your medicines handy and consult a doctor if breathing feels harder than usual.' })
  return { seasonNote: 'Instant safety guidance based on today’s live readings.', combinedRiskNote: aqi > 150 && feelsLikeC >= 41 ? 'Heat and pollution together are extra stressful — take both seriously today.' : '', recommendations: recs.slice(0, 4), source: 'fallback' }
}

export function validateAdvisory(p) {
  if (!p || typeof p !== 'object') return null
  const recs = Array.isArray(p.recommendations) ? p.recommendations
    .filter(r => r && typeof r.text === 'string' && r.text.trim())
    .slice(0, 4)
    .map(r => ({ icon: ALLOWED_ICONS.includes(r.icon) ? r.icon : 'ShieldCheck', text: r.text.trim().slice(0, 280) })) : []
  if (!recs.length) return null
  return { seasonNote: String(p.seasonNote || '').slice(0, 240), combinedRiskNote: String(p.combinedRiskNote || '').slice(0, 240), recommendations: recs, source: 'ai' }
}

export async function callGemini({ system, user, json = true, timeoutMs = 9000 }) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) return null
  for (const model of ['gemini-2.5-flash', 'gemini-2.0-flash']) {
    try {
      const ctrl = new AbortController()
      const timer = setTimeout(() => ctrl.abort(), timeoutMs)
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST', signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text: user }] }], generationConfig: { temperature: 0.5, ...(json ? { responseMimeType: 'application/json' } : {}) } }),
      }).finally(() => clearTimeout(timer))
      if (!res.ok) continue
      const data = await res.json()
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text
      if (text) return text
    } catch { /* try next model / fallback */ }
  }
  return null
}

// Simple per-instance rate limit (best effort on serverless).
const hits = new Map()
export function rateLimited(req, limit = 20, windowMs = 60000) {
  const ip = (req.headers['x-forwarded-for'] || 'local').split(',')[0].trim()
  const now = Date.now()
  const arr = (hits.get(ip) || []).filter(ts => now - ts < windowMs)
  arr.push(now); hits.set(ip, arr)
  return arr.length > limit
}
