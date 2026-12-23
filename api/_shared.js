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

export async function callGemini({ system, user, json = true, timeoutMs = 9000, history = [], grounding = false }) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) return null
  for (const model of ['gemini-2.5-flash', 'gemini-2.0-flash']) {
    try {
      const ctrl = new AbortController()
      const timer = setTimeout(() => ctrl.abort(), timeoutMs)
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST', signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [...history, { role: 'user', parts: [{ text: user }] }], ...(grounding && !json ? { tools: [{ google_search: {} }] } : {}), generationConfig: { temperature: 0.65, maxOutputTokens: 900, ...(json ? { responseMimeType: 'application/json' } : {}) } }),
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

export function detectLang(text = '', preferred = '') {
  if (/[\u0600-\u06FF]/.test(text)) return 'ur'
  if (/\b(kya|hai|hain|mujhe|mera|meri|aaj|kal|bahar|ghar|school|mask|hawa|garmi|barish|bacha|bachay|jana|chahiye|kaise|kyun|batao|theek|sahi)\b/i.test(text)) return 'roman-ur'
  return preferred === 'ur' ? 'ur' : 'en'
}
export function seasonFor(date = new Date()) {
  const m = date.getMonth() + 1
  if (m === 12 || m <= 2) return 'winter / smog season in Punjab'
  if (m <= 4) return 'spring, warming up'
  if (m <= 6) return 'peak summer heat season'
  if (m <= 9) return 'monsoon season'
  return 'autumn, smog building in Punjab'
}
export function followUps(lang, ctx = {}) {
  if (lang === 'ur') return ['کیا بچے باہر کھیل سکتے ہیں؟','ماسک کب پہنوں؟','واک کا بہترین وقت کیا ہے؟','کل موسم کیسا رہے گا؟']
  if (lang === 'roman-ur') return ['Kya bachay bahar khel sakte hain?','Mask kab pehnu?','Walk ka best time kya hai?','Kal mausam kaisa rahega?']
  return ['Can my child play outside?', ctx.aqi > 100 ? 'Which mask should I wear?' : 'Do I need a mask today?', 'Best time for a walk?', 'What about tomorrow?']
}
export function smartFallbackChat({ question, ctx, lang }) {
  const q = question.toLowerCase(), a = ctx.aqi, f = ctx.feelsLikeC, city = ctx.city || 'your city'
  const ur = lang === 'ur', roman = lang === 'roman-ur'
  const band = a == null ? 'unknown' : a <= 50 ? 'good' : a <= 100 ? 'moderate' : a <= 150 ? 'sensitive' : a <= 200 ? 'unhealthy' : 'very unhealthy'
  let en
  if (/mask|ماسک/.test(q)) en = a == null ? `I don't have a live AQI reading for ${city} right now, so be sensible: if the air looks smoggy or your throat feels it, wear a well-fitted mask outdoors.` : a <= 50 ? `Good news — ${city} air is clean right now (AQI ${a}). No mask needed today; enjoy the fresh air.` : a <= 100 ? `${city} is moderate (AQI ${a}). Most people are fine without a mask, but if you have asthma, allergies, or you're with children/elderly, a mask outdoors is a smart choice.` : `${city} air is ${band} (AQI ${a}). Yes — wear a well-fitted N95/KN95 outdoors, keep outdoor time short, and keep windows closed at home.`
  else if (/child|kid|bach|play|school|بچ|اسکول|کھیل/.test(q)) en = a == null ? `Without a live reading for ${city} I can't promise it's safe. Check the dashboard again shortly; until then keep play short and watch for coughing or watering eyes.` : a <= 100 && (f == null || f < 41) ? `Yes, children can play outside in ${city} today (AQI ${a}${f != null ? `, feels ${f}°C` : ''}). Keep water handy, prefer morning/evening, and take breaks in shade.` : `Better to keep children indoors today in ${city} (AQI ${a}${f != null ? `, feels ${f}°C` : ''}). If school is open, indoor activities are the wise choice; an N95 for the journey helps.`
  else if (/walk|run|exercise|jog|walk|واک|ورزش/.test(q)) en = `For a walk in ${city}: ${a != null && a > 150 ? `air is ${band} (AQI ${a}), so skip outdoor exercise today — indoor stretching is safer.` : `choose early morning or after sunset when it's cooler and cleaner${f != null ? ` (it feels ${f}°C now)` : ''}. Carry water and keep it gentle if AQI rises.`}`
  else if (/rain|barish|بارش|monsoon/.test(q)) en = `Rain usually washes pollution out of the air in Pakistan, so AQI often improves for a day after good rain. In ${city} right now AQI is ${a ?? 'unavailable'}${ctx.condition ? ` and conditions are ${ctx.condition}` : ''}. Watch for waterlogging and mosquitoes after rain, and check the Best Time card for the forecast.`
  else if (/tomorrow|kal|کل|forecast/.test(q)) en = ctx.forecast?.length ? `Looking ahead for ${city}: ${ctx.forecast.slice(0,3).map(s=>`${s.time} feels ${s.feelsLikeC}°C, ${s.condition||''}`).join('; ')}. AQI can shift with wind and rain, so check SAANS again in the morning for the freshest picture.` : `I don't have tomorrow's forecast loaded for ${city} yet. As a rule, early morning is cleanest and coolest; check SAANS in the morning and I'll give you the exact picture.`
  else if (/heat|hot|garmi|گرمی|temperature/.test(q)) en = f == null ? `I don't have a live temperature for ${city} right now. In Pakistan heat, the golden rules: shade, water every 20–30 minutes, light clothes, and avoid 12–4pm sun.` : f >= 43 ? `It's dangerously hot in ${city} — feels ${f}°C. Avoid midday sun completely, rest in shade, drink water every 20–30 minutes, and watch elders and outdoor workers closely.` : f >= 35 ? `It's hot in ${city} (feels ${f}°C). Carry water, wear light loose clothes, take shade breaks, and prefer morning/evening for outdoor work.` : `Temperature is comfortable in ${city} right now (feels ${f}°C). Normal activity is fine; still keep water with you.`
  else if (/why|kyun|smog|pollution|دھواں/.test(q)) en = `Pakistan's smog comes from vehicle exhaust, industry, brick kilns, crop-residue burning and dust — and in winter, cold still air traps it near the ground, especially in Punjab. That's why AQI in ${city} (${a ?? 'currently unavailable'}) can jump overnight. Rain and wind are nature's reset button.`
  else en = a == null ? `Assalam-o-Alaikum! Live readings for ${city} aren't available this moment, but I'm still here — ask me about masks, children, heat, walks or tomorrow, and check the dashboard again shortly for fresh data.` : `Assalam-o-Alaikum! Right now in ${city}: AQI ${a} (${band})${f != null ? `, feels ${f}°C` : ''}${ctx.condition ? `, ${ctx.condition}` : ''}. ${a <= 100 ? 'A fairly kind day — normal outdoor activity is fine with normal care.' : 'Take care today: mask outdoors, prefer indoors, and keep children and elders protected.'} Ask me anything — mask, school, walk, heat or tomorrow.`
  if (ur) return `السلام علیکم! ${city} میں اس وقت AQI ${a ?? 'دستیاب نہیں'} ہے${f != null ? ` اور درجہ حرارت ${f}°C محسوس ہو رہا ہے` : ''}۔ ${a != null && a > 100 ? 'آج احتیاط کریں: باہر ماسک پہنیں، بچوں اور بزرگوں کو اندر رکھیں۔' : 'آج معمول کی سرگرمیاں احتیاط کے ساتھ ٹھیک ہیں، پانی ساتھ رکھیں۔'} مزید پوچھیں — ماسک، اسکول، واک یا کل کا موسم۔`
  if (roman) return `Assalam-o-Alaikum! ${city} mein abhi AQI ${a ?? 'available nahi'} hai${f != null ? ` aur ${f}°C feel ho raha hai` : ''}. ${a != null && a > 100 ? 'Aaj ehtiyat karein: bahar mask pehnein, bachon aur buzurgon ko andar rakhein.' : 'Aaj normal activity ehtiyat ke saath theek hai, paani saath rakhein.'} Aur poochein — mask, school, walk ya kal ka mausam.`
  return en
}
