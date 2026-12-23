// Shared server helpers (underscore file = not a route on Vercel).
export const ALLOWED_ICONS = ['Wind','Droplets','Sun','CloudRain','ThermometerSun','Snowflake','ShieldCheck','Stethoscope','Home','School','Clock','AlertTriangle','Glasses','Users','HeartPulse','Umbrella','Activity']
export const clean = (v, max = 80) => typeof v === 'string' ? v.replace(/[<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max) : ''
export const num = (v, min, max) => { const n = Number(v); return v !== '' && v != null && Number.isFinite(n) && n >= min && n <= max ? n : null }
// AQI 0 / "-" / missing is NOT clean air — it is unknown.
export const normalizeAqi = v => { const n = Number(v); return Number.isFinite(n) && n >= 1 && n <= 1000 ? Math.round(n) : null }

export const PAKISTAN_CITIES = [
  ['Karachi',24.86,67.00],['Lahore',31.55,74.34],['Islamabad',33.72,73.04],['Rawalpindi',33.60,73.04],
  ['Faisalabad',31.45,73.13],['Multan',30.16,71.52],['Peshawar',34.01,71.58],['Quetta',30.18,66.99],
  ['Hyderabad',25.38,68.37],['Sialkot',32.49,74.53],['Gujranwala',32.16,74.19],['Sukkur',27.71,68.85],
  ['Bahawalpur',29.40,71.68],['Sargodha',32.08,72.67],['Mardan',34.20,72.05],['Abbottabad',34.15,73.22],
  ['Gilgit',35.92,74.31],['Skardu',35.30,75.63],['Muzaffarabad',34.37,73.47],['Sheikhupura',31.71,73.98],
]
export function detectAskedCity(text = '') {
  const q = ` ${String(text).toLowerCase()} `
  // Urdu city names for the majors
  const urdu = { 'لاہور':'Lahore','کراچی':'Karachi','اسلام آباد':'Islamabad','ملتان':'Multan','پشاور':'Peshawar','کوئٹہ':'Quetta','فیصل آباد':'Faisalabad','راولپنڈی':'Rawalpindi','حیدرآباد':'Hyderabad','گوجرانوالہ':'Gujranwala' }
  for (const [u, en] of Object.entries(urdu)) if (q.includes(u)) return en
  for (const [city] of PAKISTAN_CITIES) if (new RegExp(`\\b${city.toLowerCase()}\\b`).test(q)) return city
  return null
}
export function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371, d = x => x * Math.PI / 180
  const a = Math.sin(d(lat2-lat1)/2)**2 + Math.cos(d(lat1))*Math.cos(d(lat2))*Math.sin(d(lng2-lng1)/2)**2
  return 2 * R * Math.asin(Math.sqrt(a))
}
const FOREIGN = /\b(india|delhi|new delhi|amritsar|ludhiana|jalandhar|afghanistan|kabul|iran|tehran|china|kashi|kashgar|hotan|tajikistan|dushanbe|uzbekistan|tashkent|nepal|kathmandu)\b/i
// A WAQI station is only trusted for a Pakistani city when it is plausibly in
// Pakistan: coordinates present, within 200 km of the city, inside Pakistan's
// bounding box, and not named as a foreign place. Otherwise: Unknown.
export function validateStation({ city, lat, lng, data }) {
  const aqi = normalizeAqi(data?.aqi)
  if (aqi == null) return null
  const name = data?.city?.name || ''
  if (FOREIGN.test(name)) return null
  const geo = data?.city?.geo
  const slat = Number(Array.isArray(geo) ? geo[0] : geo?.lat), slng = Number(Array.isArray(geo) ? geo[1] : geo?.lng)
  if (!Number.isFinite(slat) || !Number.isFinite(slng)) {
    // No coords: only trust a name feed that explicitly names this city/Pakistan.
    return new RegExp(city, 'i').test(name) || /pakistan/i.test(name)
      ? { aqi, station: name || null, distanceKm: null } : null
  }
  if (slat < 23 || slat > 37.5 || slng < 60.5 || slng > 77.9) return null // outside Pakistan bbox
  const distanceKm = Math.round(haversineKm(lat, lng, slat, slng))
  if (distanceKm > 200) return null
  return { aqi, station: name || null, distanceKm }
}

export function fallbackAdvisory({ city, aqi, feelsLikeC, role, location }) {
  aqi = normalizeAqi(aqi)
  const recs = []
  if (aqi != null && aqi > 200) recs.push({ icon: 'ShieldCheck', text: `Air in ${city} is very unhealthy (AQI ${aqi}). Stay indoors, keep windows closed and wear an N95 if you must go out.` })
  else if (aqi != null && aqi > 100) recs.push({ icon: 'ShieldCheck', text: `Wear a well-fitted mask outdoors in ${city} (AQI ${aqi}) and keep outdoor time short, especially if you are sensitive.` })
  else if (aqi != null) recs.push({ icon: 'Wind', text: `Air quality in ${city} is acceptable today (AQI ${aqi}). Normal outdoor activity is fine.` })
  else recs.push({ icon: 'AlertTriangle', text: `Live AQI for ${city || 'your city'} is unavailable right now, so I can't call the air safe. As a precaution, sensitive people, children and elders should wear a mask outdoors and keep outdoor time moderate until a reading returns.` })
  if (feelsLikeC != null && feelsLikeC >= 43) recs.push({ icon: 'ThermometerSun', text: 'Extreme heat: avoid midday sun, rest in shade and drink water every 20–30 minutes.' })
  else if (feelsLikeC != null && feelsLikeC >= 35) recs.push({ icon: 'Droplets', text: 'It feels hot — carry water, wear light clothing and take shade breaks.' })
  recs.push({ icon: 'Home', text: `Plan your time at ${location || 'your location'} around the cleanest, coolest hours (early morning/evening).` })
  if (/patient|vulnerable/i.test(role || '')) recs.push({ icon: 'HeartPulse', text: 'Keep your medicines handy and consult a doctor if breathing feels harder than usual.' })
  return { seasonNote: aqi == null ? 'Instant precaution guidance — live AQI unavailable.' : 'Instant safety guidance based on today’s live readings.', combinedRiskNote: aqi != null && aqi > 150 && feelsLikeC >= 41 ? 'Heat and pollution together are extra stressful — take both seriously today.' : '', recommendations: recs.slice(0, 4), source: 'fallback' }
}
export function validateAdvisory(p) {
  if (!p || typeof p !== 'object') return null
  const recs = Array.isArray(p.recommendations) ? p.recommendations
    .filter(r => r && typeof r.text === 'string' && r.text.trim()).slice(0, 4)
    .map(r => ({ icon: ALLOWED_ICONS.includes(r.icon) ? r.icon : 'ShieldCheck', text: r.text.trim().slice(0, 280) })) : []
  if (!recs.length) return null
  return { seasonNote: String(p.seasonNote || '').slice(0, 240), combinedRiskNote: String(p.combinedRiskNote || '').slice(0, 240), recommendations: recs, source: 'ai' }
}

// Gemini generateContent. Returns { text, reason } — reason is a log-safe code
// (no key, no prompt) so the client/meta can show why AI did not answer.
// Fixes vs round 2: history must start with a user turn and alternate roles
// (the bot greeting first caused HTTP 400), thinking budget off so output
// tokens are not eaten by reasoning, all text parts joined, error codes kept.
export function sanitizeHistory(history = []) {
  const out = []
  for (const m of history) {
    const text = m?.parts?.[0]?.text
    if (!text) continue
    const role = m.role === 'model' ? 'model' : 'user'
    if (!out.length && role === 'model') continue // Gemini: first turn must be user
    if (out.length && out[out.length - 1].role === role) out[out.length - 1].parts[0].text += `\n${text}`
    else out.push({ role, parts: [{ text }] })
  }
  return out
}
export async function callGeminiDetailed({ system, user, json = true, timeoutMs = 9000, history = [], grounding = false, models = ['gemini-2.5-flash', 'gemini-2.0-flash'] }) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) return { text: null, reason: 'no_api_key' }
  const contents = sanitizeHistory(history)
  if (contents.length && contents[contents.length - 1].role === 'user') contents[contents.length - 1].parts[0].text += `\n${user}`
  else contents.push({ role: 'user', parts: [{ text: user }] })
  let reason = 'unknown'
  for (const model of models) {
    try {
      const ctrl = new AbortController()
      const timer = setTimeout(() => ctrl.abort(), timeoutMs)
      const body = {
        systemInstruction: { parts: [{ text: system }] },
        contents,
        ...(grounding && !json ? { tools: [{ google_search: {} }] } : {}),
        generationConfig: {
          temperature: 0.65, maxOutputTokens: 2048,
          ...(model.startsWith('gemini-2.5') ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
          ...(json ? { responseMimeType: 'application/json' } : {}),
        },
      }
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST', signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify(body),
      }).finally(() => clearTimeout(timer))
      if (!res.ok) {
        let status = ''
        try { status = (await res.json())?.error?.status || '' } catch { /* ignore */ }
        reason = `http_${res.status}${status ? `_${String(status).toLowerCase()}` : ''}${grounding ? '_grounded' : ''}`
        continue
      }
      const data = await res.json()
      const cand = data?.candidates?.[0]
      const text = (cand?.content?.parts || []).map(p => p.text || '').join('').trim()
      if (text) return { text, reason: grounding ? 'ok_grounded' : 'ok', model }
      reason = data?.promptFeedback?.blockReason ? `blocked_${String(data.promptFeedback.blockReason).toLowerCase()}`
        : cand?.finishReason ? `empty_${String(cand.finishReason).toLowerCase()}` : 'empty_response'
    } catch (e) { reason = e?.name === 'AbortError' ? 'timeout' : 'network_error' }
  }
  return { text: null, reason }
}
export async function callGemini(opts) { return (await callGeminiDetailed(opts)).text }

const hits = new Map()
export function rateLimited(req, limit = 20, windowMs = 60000) {
  const ip = (req.headers['x-forwarded-for'] || 'local').split(',')[0].trim()
  const now = Date.now()
  const arr = (hits.get(ip) || []).filter(ts => now - ts < windowMs)
  arr.push(now); hits.set(ip, arr)
  return arr.length > limit
}

// Language: Urdu script wins. Roman Urdu needs real Urdu markers — English
// words like "mask"/"school" must NOT flip an English question to Roman Urdu.
export function detectLang(text = '', preferred = '') {
  if (/[\u0600-\u06FF]/.test(text)) return 'ur'
  const q = ` ${String(text).toLowerCase()} `
  const romanHits = (q.match(/\b(kya|hai|hain|mujhe|mera|meri|aaj|kal|bahar|ghar|hawa|garmi|sardi|barish|bacha|bachay|bachon|jana|chahiye|kaise|kaisa|kaisi|kyun|batao|bataein|theek|sahi|pehnu|pehna|khel|sakta|sakte|sakti|mausam|rahega|hoga|karun|karoon|wala|wali|bohat|bahut|abhi|phir|lekin|aur|nahi|nahin)\b/g) || []).length
  const englishHits = (q.match(/\b(the|should|what|when|where|why|how|can|could|will|would|today|tomorrow|outside|play|need|wear|please|tell|about|child|children|walk|morning|evening|is|are|do|does|my|me|in)\b/g) || []).length
  if (romanHits >= 2 && romanHits >= englishHits) return 'roman-ur'
  if (romanHits >= 3) return 'roman-ur'
  return preferred === 'ur' && englishHits === 0 && romanHits === 0 ? 'ur' : 'en'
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
  return ['Can my child play outside?', ctx.aqi != null && ctx.aqi > 100 ? 'Which mask should I wear?' : 'Do I need a mask today?', 'Best time for a walk?', 'What about tomorrow?']
}

const INTENTS = [
  ['child', /child|kid|bach|play|school|بچ|اسکول|کھیل/],
  ['mask', /mask|ماسک|n95|kn95/],
  ['tomorrow', /tomorrow|kal\b|کل|forecast|next day/],
  ['walk', /walk|run|exercise|jog|سیر|واک|ورزش/],
  ['rain', /rain|barish|بارش|monsoon|storm/],
  ['heat', /heat|hot|garmi|گرمی|temperature|loo\b/],
  ['why', /why|kyun|smog|pollution|دھواں|wajah/],
]
export function detectIntents(text = '') {
  const q = String(text).toLowerCase()
  return INTENTS.filter(([, re]) => re.test(q)).map(([name]) => name)
}

// Intelligent rule-based fallback: asked-city aware (ctx already resolved to
// the asked city by the handler), intent-aware in all three languages,
// multi-turn aware, and never invents / zeroes a missing AQI.
export function smartFallbackChat({ question, ctx, lang, history = [] }) {
  const a = normalizeAqi(ctx.aqi), f = ctx.feelsLikeC, city = ctx.city || 'your city'
  const band = a == null ? 'unknown' : a <= 50 ? 'good' : a <= 100 ? 'moderate' : a <= 150 ? 'unhealthy for sensitive groups' : a <= 200 ? 'unhealthy' : 'very unhealthy'
  let intents = detectIntents(question)
  // Follow-ups like "and tomorrow?" / "what about my child?" inherit the
  // previous user intent so the answer stays on-topic.
  const prevUser = [...history].reverse().find(m => (m.from === 'me' || m.role === 'user'))
  const prevText = prevUser?.text || prevUser?.parts?.[0]?.text || ''
  const prevIntents = detectIntents(prevText)
  if (prevIntents.length && (intents.length <= 1)) intents = [...new Set([...intents, ...prevIntents])]
  const has = i => intents.includes(i)
  const fc = Array.isArray(ctx.forecast) ? ctx.forecast : []
  const tomorrowSlots = fc.slice(3, 8).length ? fc.slice(3, 8) : fc.slice(0, 3)
  const fcText = tomorrowSlots.length ? tomorrowSlots.map(s => `${s.time} feels ${s.feelsLikeC}°C${s.condition ? `, ${s.condition}` : ''}`).join('; ') : ''
  const aqiPhrase = {
    en: a == null ? `I don't have a live AQI reading for ${city} right now (unknown — not zero, and not automatically safe)` : `${city} AQI is ${a} (${band})`,
    roman: a == null ? `${city} ki live AQI reading abhi available nahi hai (unknown hai — zero nahi, aur automatically safe bhi nahi)` : `${city} ka AQI ${a} hai (${band})`,
    ur: a == null ? `${city} کی لائیو AQI ریڈنگ اس وقت دستیاب نہیں (نامعلوم ہے — صفر نہیں، اور خودکار طور پر محفوظ بھی نہیں)` : `${city} کا AQI ${a} ہے (${band})`,
  }
  const L = lang === 'ur' ? 'ur' : lang === 'roman-ur' ? 'roman' : 'en'
  const pick = obj => obj[L]
  let answer
  if (has('child') && has('tomorrow')) {
    answer = pick({
      en: `For your child tomorrow in ${city}: ${aqiPhrase.en}${f != null ? `, feels ${f}°C now` : ''}. ${fcText ? `Forecast ahead: ${fcText}. ` : ''}${a != null && a > 100 ? 'Keep outdoor play short tomorrow, prefer indoors, and use a well-fitted mask for the school journey.' : a == null ? 'Until a live reading returns, keep play moderate, watch for coughing/watering eyes, and check SAANS again in the morning before school.' : 'Outdoor play should be fine with water, shade breaks, and morning/evening timing.'}`,
      roman: `Kal ${city} mein bachay ke liye: ${aqiPhrase.roman}${f != null ? `, abhi ${f}°C feel ho raha hai` : ''}. ${fcText ? `Forecast: ${fcText}. ` : ''}${a != null && a > 100 ? 'Kal bahar khel short rakhein, andar ko tarjeeh dein, school ke safar mein mask pehnayein.' : a == null ? 'Jab tak live reading na aaye, khel moderate rakhein, khansi/aankhon par nazar rakhein, subah school se pehle SAANS dobara check karein.' : 'Bahar khel theek rahega — paani, shade breaks, subah/shaam ka waqt best hai.'}`,
      ur: `کل ${city} میں بچے کے لیے: ${aqiPhrase.ur}${f != null ? `، ابھی ${f}°C محسوس ہو رہا ہے` : ''}۔ ${fcText ? `پیش گوئی: ${fcText}۔ ` : ''}${a != null && a > 100 ? 'کل باہر کھیل مختصر رکھیں، اندر کو ترجیح دیں، اسکول کے سفر میں ماسک پہنائیں۔' : a == null ? 'جب تک لائیو ریڈنگ نہ آئے، کھیل معتدل رکھیں اور صبح اسکول سے پہلے دوبارہ چیک کریں۔' : 'باہر کھیل ٹھیک رہے گا — پانی، سایہ اور صبح/شام کا وقت بہترین ہے۔'}`,
    })
  } else if (has('mask')) {
    answer = pick({
      en: a == null ? `${aqiPhrase.en}. As a precaution: if the air looks smoggy, your throat/eyes feel it, or you're sensitive, pregnant, elderly or with children — wear a well-fitted mask outdoors in ${city} today.` : a <= 50 ? `Good news — ${aqiPhrase.en}. No mask needed in ${city} today; enjoy the fresh air.` : a <= 100 ? `${aqiPhrase.en}. Most people are fine without a mask in ${city}, but with asthma, allergies, children or elders, a mask outdoors is a smart choice.` : `Yes — ${aqiPhrase.en}. Wear a well-fitted N95/KN95 outdoors in ${city}, keep outdoor time short, and keep windows closed at home.`,
      roman: a == null ? `${aqiPhrase.roman}. Ehtiyat ke tor par: agar hawa smoggy lage, gala/aankhein mehsoos karein, ya aap sensitive hain, buzurg hain ya bachay saath hain — ${city} mein bahar mask pehnein.` : a <= 50 ? `Khushkhabri — ${aqiPhrase.roman}. Aaj ${city} mein mask ki zaroorat nahi, taza hawa ka maza lein.` : a <= 100 ? `${aqiPhrase.roman}. Zyada tar log baghair mask theek hain, lekin asthma, allergy, bachon ya buzurgon ke saath bahar mask behtar hai.` : `Ji haan — ${aqiPhrase.roman}. ${city} mein bahar N95/KN95 mask pehnein, bahar waqt short rakhein, ghar ki khirkiyan band rakhein.`,
      ur: a == null ? `${aqiPhrase.ur}۔ احتیاط کے طور پر: اگر ہوا دھندلی لگے یا آپ حساس ہیں، بزرگ ہیں یا بچے ساتھ ہیں تو ${city} میں باہر ماسک پہنیں۔` : a <= 50 ? `خوشخبری — ${aqiPhrase.ur}۔ آج ${city} میں ماسک کی ضرورت نہیں۔` : a <= 100 ? `${aqiPhrase.ur}۔ زیادہ تر لوگ بغیر ماسک ٹھیک ہیں، لیکن دمہ، الرجی، بچوں یا بزرگوں کے ساتھ ماسک بہتر ہے۔` : `جی ہاں — ${aqiPhrase.ur}۔ ${city} میں باہر N95/KN95 ماسک پہنیں اور باہر وقت مختصر رکھیں۔`,
    })
  } else if (has('child')) {
    answer = pick({
      en: a == null ? `${aqiPhrase.en}, so I can't promise outdoor play is safe in ${city}. Keep play short/moderate, prefer morning/evening, watch for coughing or watering eyes, and recheck SAANS shortly.` : a <= 100 && (f == null || f < 41) ? `Yes — children can play outside in ${city} today (${aqiPhrase.en}${f != null ? `, feels ${f}°C` : ''}). Water handy, shade breaks, morning/evening best.` : `Better keep children indoors in ${city} today (${aqiPhrase.en}${f != null ? `, feels ${f}°C` : ''}). Indoor school activities are wise; a mask helps for the journey.`,
      roman: a == null ? `${aqiPhrase.roman}, is liye mein ${city} mein bahar khel ko safe nahi keh sakta. Khel short/moderate rakhein, subah/shaam behtar hai, khansi par nazar rakhein.` : a <= 100 && (f == null || f < 41) ? `Ji haan — bachay aaj ${city} mein bahar khel sakte hain (${aqiPhrase.roman}${f != null ? `, ${f}°C feel` : ''}). Paani saath rakhein, shade breaks lein.` : `Aaj bachon ko ${city} mein andar rakhna behtar hai (${aqiPhrase.roman}${f != null ? `, ${f}°C feel` : ''}). School mein indoor activities wise hain.`,
      ur: a == null ? `${aqiPhrase.ur}، اس لیے میں ${city} میں باہر کھیل کو محفوظ نہیں کہہ سکتا۔ کھیل مختصر رکھیں اور علامات پر نظر رکھیں۔` : a <= 100 && (f == null || f < 41) ? `جی ہاں — بچے آج ${city} میں باہر کھیل سکتے ہیں (${aqiPhrase.ur})۔ پانی ساتھ رکھیں۔` : `آج بچوں کو ${city} میں اندر رکھنا بہتر ہے (${aqiPhrase.ur})۔`,
    })
  } else if (has('tomorrow')) {
    answer = pick({
      en: fcText ? `Tomorrow in ${city}: ${fcText}. Right now ${aqiPhrase.en}. AQI can shift with wind/rain, so check SAANS again in the morning for the freshest mask/school call.` : `I don't have tomorrow's forecast loaded for ${city} yet. Right now ${aqiPhrase.en}. Early morning is usually cleanest and coolest — check SAANS in the morning and I'll give the exact picture.`,
      roman: fcText ? `Kal ${city} mein: ${fcText}. Abhi ${aqiPhrase.roman}. Hawa/barish se AQI badal sakta hai, subah SAANS dobara check karein.` : `Kal ki forecast abhi ${city} ke liye loaded nahi. Abhi ${aqiPhrase.roman}. Subah ka waqt aam tor par sab se saaf aur thanda hota hai.`,
      ur: fcText ? `کل ${city} میں: ${fcText}۔ ابھی ${aqiPhrase.ur}۔ صبح دوبارہ چیک کریں۔` : `کل کی پیش گوئی ابھی ${city} کے لیے دستیاب نہیں۔ ابھی ${aqiPhrase.ur}۔`,
    })
  } else if (has('walk')) {
    answer = pick({
      en: a != null && a > 150 ? `Skip outdoor exercise in ${city} today — ${aqiPhrase.en}. Indoor stretching is safer; try again early morning when air is cleaner.` : `For a walk in ${city}, choose early morning or after sunset — cooler and cleaner${f != null ? ` (feels ${f}°C now)` : ''}. ${aqiPhrase.en}${a == null ? ', so keep it gentle and stop if breathing feels hard.' : '. Carry water and keep it gentle if AQI rises.'}`,
      roman: a != null && a > 150 ? `Aaj ${city} mein bahar exercise skip karein — ${aqiPhrase.roman}. Indoor stretching zyada safe hai.` : `${city} mein walk ke liye subah jaldi ya maghrib ke baad best hai${f != null ? ` (abhi ${f}°C feel)` : ''}. ${aqiPhrase.roman}. Paani saath rakhein.`,
      ur: a != null && a > 150 ? `آج ${city} میں باہر ورزش چھوڑ دیں — ${aqiPhrase.ur}۔` : `${city} میں واک کے لیے صبح جلدی یا مغرب کے بعد بہترین ہے۔ ${aqiPhrase.ur}۔ پانی ساتھ رکھیں۔`,
    })
  } else if (has('rain')) {
    answer = pick({
      en: `Rain usually washes pollution out of Pakistan's air, so AQI often improves for a day after good rain. In ${city} right now ${aqiPhrase.en}${ctx.condition ? ` and conditions are ${ctx.condition}` : ''}. After rain, watch waterlogging and mosquitoes.`,
      roman: `Barish aam tor par hawa saaf kar deti hai, AQI ek din behtar ho jata hai. ${city} mein abhi ${aqiPhrase.roman}${ctx.condition ? `, mausam ${ctx.condition}` : ''}. Barish ke baad paani khara honay aur machharon se ehtiyat karein.`,
      ur: `بارش عام طور پر ہوا صاف کر دیتی ہے۔ ${city} میں ابھی ${aqiPhrase.ur}۔ بارش کے بعد کھڑے پانی اور مچھروں سے احتیاط کریں۔`,
    })
  } else if (has('heat')) {
    answer = pick({
      en: f == null ? `I don't have a live temperature for ${city} right now. Golden rules for Pakistan heat: shade, water every 20–30 minutes, light clothes, avoid 12–4pm sun.` : f >= 43 ? `Dangerously hot in ${city} — feels ${f}°C. Avoid midday sun completely, rest in shade, water every 20–30 minutes, watch elders and outdoor workers.` : f >= 35 ? `Hot in ${city} (feels ${f}°C). Carry water, light loose clothes, shade breaks, morning/evening for outdoor work.` : `Comfortable in ${city} right now (feels ${f}°C). Normal activity is fine; keep water with you.`,
      roman: f == null ? `${city} ka live temperature abhi available nahi. Garmi ke usool: shade, har 20–30 minute paani, halke kapray, 12–4 ki dhoop se bachein.` : f >= 43 ? `${city} mein khatarnak garmi hai — ${f}°C feel. Dopahar ki dhoop bilkul avoid karein, shade mein rest, paani peete rahein.` : f >= 35 ? `${city} mein garmi hai (${f}°C feel). Paani saath rakhein, halke kapray, shade breaks lein.` : `${city} mein mausam comfortable hai (${f}°C feel). Normal activity theek hai.`,
      ur: f == null ? `${city} کا لائیو درجہ حرارت دستیاب نہیں۔ سایہ، پانی اور دوپہر کی دھوپ سے بچیں۔` : f >= 43 ? `${city} میں خطرناک گرمی ہے — ${f}°C۔ دوپہر کی دھوپ سے مکمل بچیں، پانی پیتے رہیں۔` : f >= 35 ? `${city} میں گرمی ہے (${f}°C)۔ پانی ساتھ رکھیں۔` : `${city} میں موسم آرام دہ ہے (${f}°C)۔`,
    })
  } else if (has('why')) {
    answer = pick({
      en: `Pakistan's smog comes from vehicle exhaust, industry, brick kilns, crop-residue burning and dust — and in winter cold, still air traps it near the ground, especially in Punjab. That's why ${city} AQI (${a ?? 'currently unknown'}) can jump overnight. Rain and wind are nature's reset button.`,
      roman: `Pakistan ki smog gaariyon, industry, bhatton, fasal jalane aur gard se banti hai — sardiyon mein thandi, thehri hawa isay zameen ke paas rok leti hai, khaas tor par Punjab mein. Isi liye ${city} ka AQI (${a ?? 'abhi unknown'}) raat bhar mein barh sakta hai. Barish aur hawa nature ka reset hain.`,
      ur: `پاکستان کی اسموگ گاڑیوں، صنعت، بھٹوں، فصل جلانے اور گرد سے بنتی ہے، اور سردیوں میں ٹھہری ہوا اسے زمین کے پاس روک لیتی ہے۔ اسی لیے ${city} کا AQI (${a ?? 'نامعلوم'}) راتوں رات بڑھ سکتا ہے۔`,
    })
  } else {
    answer = pick({
      en: `Assalam-o-Alaikum! ${aqiPhrase.en}${f != null ? `, feels ${f}°C` : ''}${ctx.condition ? `, ${ctx.condition}` : ''}. ${a == null ? 'Take normal precautions until a reading returns.' : a <= 100 ? 'A fairly kind day — normal outdoor activity is fine with normal care.' : 'Take care today: mask outdoors, prefer indoors, protect children and elders.'} Ask me about mask, school, walk, heat, rain or tomorrow — for ${city} or any Pakistani city.`,
      roman: `Assalam-o-Alaikum! ${aqiPhrase.roman}${f != null ? `, ${f}°C feel ho raha hai` : ''}. ${a == null ? 'Reading aanay tak normal ehtiyat rakhein.' : a <= 100 ? 'Din kaafi behtar hai — normal activity ehtiyat ke saath theek hai.' : 'Aaj ehtiyat karein: bahar mask, andar ko tarjeeh, bachon/buzurgon ki hifazat.'} Mask, school, walk, garmi, barish ya kal ke baray mein poochein.`,
      ur: `السلام علیکم! ${aqiPhrase.ur}${f != null ? `، ${f}°C محسوس ہو رہا ہے` : ''}۔ ${a == null ? 'ریڈنگ آنے تک احتیاط رکھیں۔' : a <= 100 ? 'دن کافی بہتر ہے۔' : 'آج احتیاط کریں: باہر ماسک پہنیں۔'} ماسک، اسکول، واک یا کل کے بارے میں پوچھیں۔`,
    })
  }
  return answer
}
