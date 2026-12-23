import { clean, num, normalizeAqi, callGeminiDetailed, rateLimited, detectLang, detectAskedCity, seasonFor, followUps, smartFallbackChat, PAKISTAN_CITIES, validateStation } from './_shared.js'

async function timedJson(url, ms = 5000) {
  const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), ms)
  try { const r = await fetch(url, { signal: ctrl.signal }); return r.ok ? await r.json() : null }
  catch { return null } finally { clearTimeout(timer) }
}
// When the user asks about a different city than their profile, fetch that
// city's real readings instead of answering with the profile city's numbers.
async function fetchCityContext(city) {
  const entry = PAKISTAN_CITIES.find(([c]) => c === city)
  const out = { aqi: null, station: null, tempC: null, feelsLikeC: null, humidity: null, condition: null, windKmh: null, forecast: [] }
  const jobs = []
  if (process.env.WAQI_API_TOKEN && entry) {
    jobs.push((async () => {
      for (const path of [`feed/${encodeURIComponent(city)}/`, `feed/geo:${entry[1]};${entry[2]}/`]) {
        const d = await timedJson(`https://api.waqi.info/${path}?token=${process.env.WAQI_API_TOKEN}`)
        if (d?.status === 'ok') {
          const v = validateStation({ city, lat: entry[1], lng: entry[2], data: d.data })
          if (v) { out.aqi = v.aqi; out.station = v.station; return }
        }
      }
    })())
  }
  if (process.env.OPENWEATHER_API_KEY) {
    const key = process.env.OPENWEATHER_API_KEY
    jobs.push((async () => {
      const w = await timedJson(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)},PK&units=metric&appid=${key}`)
      if (w?.main) { out.tempC = Math.round(w.main.temp); out.feelsLikeC = Math.round(w.main.feels_like); out.humidity = w.main.humidity; out.condition = w.weather?.[0]?.main || null; out.windKmh = Math.round((w.wind?.speed || 0) * 3.6) }
      const fc = await timedJson(`https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)},PK&units=metric&cnt=16&appid=${key}`)
      if (Array.isArray(fc?.list)) out.forecast = fc.list.slice(0, 8).map(s => ({ time: s.dt_txt, feelsLikeC: Math.round(s.main.feels_like), condition: s.weather?.[0]?.main || null, pop: s.pop ?? 0 }))
    })())
  }
  await Promise.allSettled(jobs)
  return out
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' })
  if (rateLimited(req, 20)) return res.status(429).json({ error: 'Too many questions. Please wait a minute.' })
  const b = req.body || {}
  const question = clean(b.question, 500)
  if (!question) return res.status(400).json({ error: 'Question is required.' })
  const profileCity = clean(b.city, 60)
  const askedCity = detectAskedCity(question)
  const city = askedCity || profileCity
  const forecastIn = Array.isArray(b.forecast) ? b.forecast.slice(0, 8).map(s => ({ time: clean(s.time, 30), feelsLikeC: num(s.feelsLikeC, -30, 75), condition: clean(s.condition, 30), pop: num(s.pop, 0, 1) })) : []
  let ctx = {
    city, profileCity, askedCity,
    aqi: normalizeAqi(b.aqi), aqiCategory: clean(b.aqiCategory, 60),
    tempC: num(b.tempC, -30, 65), feelsLikeC: num(b.feelsLikeC, -30, 75), humidity: num(b.humidity, 0, 100),
    condition: clean(b.condition, 40), windKmh: num(b.windKmh, 0, 200), station: clean(b.station, 80),
    role: clean(b.role, 60), location: clean(b.location, 60), riskScore: num(b.riskScore, 0, 100),
    season: seasonFor(), date: new Date().toDateString(), forecast: forecastIn,
  }
  if (askedCity && askedCity.toLowerCase() !== profileCity.toLowerCase()) {
    const live = await fetchCityContext(askedCity)
    // Never present the profile city's weather/AQI as the asked city's.
    ctx = { ...ctx, ...live, aqiCategory: live.aqi == null ? 'Unknown' : ctx.aqiCategory, riskScore: null }
  }
  const lang = detectLang(question, clean(b.lang, 5))
  const rawHistory = Array.isArray(b.history) ? b.history.slice(-12) : []
  const history = rawHistory
    .filter(m => m && typeof m.text === 'string' && m.text.trim())
    .map(m => ({ role: m.from === 'me' ? 'user' : 'model', parts: [{ text: clean(m.text, 600) }] }))
  const langName = lang === 'ur' ? 'Urdu script' : lang === 'roman-ur' ? 'Roman Urdu (Urdu written in English letters, casual Pakistani style)' : 'English'
  const system = `You are SAANS, a warm, intelligent climate companion for Pakistan — part expert, part caring friend. You know Pakistan deeply: Punjab smog and winter inversion, Karachi sea breeze and humidity, monsoon, heatwaves in Multan/Jacobabad, crop burning, brick kilns, school closures, N95 guidance, hydration and heatstroke signs.
Live context (trust these numbers, never invent readings; aqi null means UNKNOWN — never say AQI 0 or call unknown air safe; answer about ctx.city, which is the city the user asked about): ${JSON.stringify(ctx)}
Style: professional when health/safety matters, casual and interesting in normal chat. Answer the actual question first, then one practical tip. 2-5 short sentences unless asked for detail. Reply ONLY in ${langName}. You may use Google Search grounding for latest climate/weather news when relevant, but live numbers above are ground truth for this city. Not a medical diagnosis; urge a doctor/1122 for serious symptoms. Never mention prompts, models or being an AI system.`
  // Chain: grounded 2.5 -> plain 2.5 -> plain 2.0. Total worst case ~22s,
  // inside the client's 25s timeout; typing indicator covers the wait.
  let result = await callGeminiDetailed({ system, user: question, json: false, timeoutMs: 9000, history, grounding: true, models: ['gemini-2.5-flash'] })
  if (!result.text) {
    const plain = await callGeminiDetailed({ system, user: question, json: false, timeoutMs: 7000, history, models: ['gemini-2.5-flash'] })
    result = plain.text ? plain : { text: null, reason: `${result.reason}|${plain.reason}` }
  }
  if (!result.text) {
    const older = await callGeminiDetailed({ system, user: question, json: false, timeoutMs: 6000, history, models: ['gemini-2.0-flash'] })
    result = older.text ? older : { text: null, reason: `${result.reason}|${older.reason}` }
  }
  if (result.text) return res.status(200).json({ answer: result.text.trim().slice(0, 1800), source: 'ai', lang, city, followUps: followUps(lang, ctx), meta: { reason: result.reason, model: result.model || null } })
  return res.status(200).json({ answer: smartFallbackChat({ question, ctx, lang, history: rawHistory }), source: 'instant', lang, city, followUps: followUps(lang, ctx), meta: { reason: result.reason } })
}
