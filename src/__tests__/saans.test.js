import { describe, it, expect } from 'vitest'
import { classifyAqi, classifyHeat, healthRiskScore, protectionGuide, fallbackAdvisory, bestTimeSlots } from '../constants'
describe('classification', () => {
  it('AQI bands', () => { expect(classifyAqi(30).label).toBe('Good'); expect(classifyAqi(180).label).toBe('Unhealthy'); expect(classifyAqi(null).label).toBe('Unknown') })
  it('heat bands', () => { expect(classifyHeat(20).label).toBe('Comfortable'); expect(classifyHeat(50).label).toBe('Dangerous Heat') })
})
describe('risk score', () => {
  it('null without data', () => expect(healthRiskScore({})).toBeNull())
  it('patient outdoors in smog scores higher than office at home', () => {
    const hi = healthRiskScore({ aqi: 250, feelsLikeC: 44, roleId: 'patient', locationId: 'playground' })
    const lo = healthRiskScore({ aqi: 40, feelsLikeC: 24, roleId: 'office', locationId: 'home' })
    expect(hi.score).toBeGreaterThan(lo.score); expect(hi.score).toBeLessThanOrEqual(100)
  })
})
describe('protection + fallback', () => {
  it('mask guidance scales', () => { expect(protectionGuide({ aqi: 30 }).mask).toMatch(/No mask/); expect(protectionGuide({ aqi: 250 }).mask).toMatch(/N95/) })
  it('fallback never empty, handles missing AQI honestly', () => {
    const f = fallbackAdvisory({ city: 'Lahore', aqi: null, feelsLikeC: 30, role: 'Student', location: 'School' })
    expect(f.recommendations.length).toBeGreaterThan(0); expect(f.source).toBe('fallback')
    expect(f.recommendations[0].text).toMatch(/unavailable/)
  })
})
describe('best time', () => {
  it('ranks cooler dry slot first', () => {
    const ranked = bestTimeSlots([{ time: 'a', feelsLikeC: 45, pop: 0 }, { time: 'b', feelsLikeC: 26, pop: 0 }], 80)
    expect(ranked[0].time).toBe('b')
  })
})

describe('best time varied scoring', () => {
  it('morning beats midday at same temp', () => {
    const ranked = bestTimeSlots([{ time: '2026-12-24 13:00:00', feelsLikeC: 30, pop: 0 }, { time: '2026-12-24 06:00:00', feelsLikeC: 30, pop: 0 }], 60)
    expect(ranked[0].time).toContain('06:00'); expect(ranked[0].score).not.toBe(ranked[1].score)
  })
})

import { detectLang, detectAskedCity, smartFallbackChat, validateStation, sanitizeHistory, normalizeAqi } from '../../api/_shared.js'
describe('round3 chat fallback', () => {
  it('English mask question stays English, asked city honoured', () => {
    expect(detectLang('Do I need a mask in Lahore today?')).toBe('en')
    expect(detectLang('Should my child play outside at school?')).toBe('en')
    expect(detectAskedCity('Do I need a mask in Lahore today?')).toBe('Lahore')
    const a = smartFallbackChat({ question: 'Do I need a mask in Lahore today?', lang: 'en', ctx: { city: 'Lahore', aqi: 180, feelsLikeC: 20 } })
    expect(a).toMatch(/Lahore/); expect(a).toMatch(/N95/); expect(a).not.toMatch(/Assalam-o-Alaikum! Lahore mein/)
  })
  it('tomorrow + child follow-up inherits intent', () => {
    const a = smartFallbackChat({ question: 'And tomorrow?', lang: 'en',
      history: [{ from: 'me', text: 'Can my child play outside?' }],
      ctx: { city: 'Multan', aqi: null, feelsLikeC: 30, forecast: [{ time: 'tomorrow 09:00', feelsLikeC: 28, condition: 'Clear' }] } })
    expect(a).toMatch(/child tomorrow/i); expect(a).toMatch(/unknown/i); expect(a).not.toMatch(/AQI 0/)
  })
  it('Roman Urdu detected and answered in Roman Urdu', () => {
    expect(detectLang('Kal mausam kaisa rahega, kya bachay bahar khel sakte hain?')).toBe('roman-ur')
    const a = smartFallbackChat({ question: 'Kya mujhe aaj mask pehna chahiye?', lang: 'roman-ur', ctx: { city: 'Karachi', aqi: 40, feelsLikeC: 30 } })
    expect(a).toMatch(/mask ki zaroorat nahi/)
  })
  it('unknown AQI is precaution, never safe/zero', () => {
    expect(normalizeAqi(0)).toBeNull(); expect(normalizeAqi('-')).toBeNull()
    expect(protectionGuide({ aqi: null }).mask).toMatch(/precaution/i)
    expect(protectionGuide({ aqi: 0 }).mask).toMatch(/precaution/i)
    expect(healthRiskScore({ aqi: null, feelsLikeC: 30 }).estimated).toBe(true)
  })
  it('foreign/distant stations rejected, local accepted', () => {
    expect(validateStation({ city: 'Lahore', lat: 31.55, lng: 74.34, data: { aqi: 200, city: { name: 'Delhi, India', geo: [28.61, 77.20] } } })).toBeNull()
    expect(validateStation({ city: 'Gilgit', lat: 35.92, lng: 74.31, data: { aqi: 90, city: { name: 'Kashi, China', geo: [39.47, 75.99] } } })).toBeNull()
    expect(validateStation({ city: 'Lahore', lat: 31.55, lng: 74.34, data: { aqi: 160, city: { name: 'Lahore, Pakistan', geo: [31.52, 74.35] } } })?.aqi).toBe(160)
  })
  it('Gemini history starts with user and alternates', () => {
    const h = sanitizeHistory([{ role: 'model', parts: [{ text: 'hi' }] }, { role: 'user', parts: [{ text: 'a' }] }, { role: 'user', parts: [{ text: 'b' }] }])
    expect(h).toHaveLength(1); expect(h[0].role).toBe('user'); expect(h[0].parts[0].text).toContain('b')
  })
})
