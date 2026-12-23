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
