import { useState, useEffect, useCallback } from 'react'
import Header from './components/Header'
import Onboarding from './components/Onboarding'
import Hero from './components/Hero'
import About from './components/About'
import RiskBadge from './components/RiskBadge'
import HeatBadge from './components/HeatBadge'
import AdvisoryCard from './components/AdvisoryCard'
import CommunityReports from './components/CommunityReports'
import Footer from './components/Footer'
import { classifyAqi, classifyHeat } from './constants'

const PROFILE_KEY = 'saans_profile'

export default function App() {
  const [profile, setProfile] = useState(() => {
    try { return JSON.parse(localStorage.getItem(PROFILE_KEY)) } catch { return null }
  })

  const [aqi, setAqi] = useState(null)
  const [aqiLoading, setAqiLoading] = useState(false)
  const [aqiError, setAqiError] = useState(null)

  const [weather, setWeather] = useState(null)
  const [weatherLoading, setWeatherLoading] = useState(false)
  const [weatherError, setWeatherError] = useState(null)

  const [advisory, setAdvisory] = useState(null)
  const [advisoryLoading, setAdvisoryLoading] = useState(false)
  const [advisoryError, setAdvisoryError] = useState(null)

  const fetchData = useCallback(async (p) => {
    setAqi(null); setAqiError(null)
    setWeather(null); setWeatherError(null)
    setAdvisory(null); setAdvisoryError(null)
    setAqiLoading(true); setWeatherLoading(true)

    // Fetch AQI and weather in parallel — independent data sources.
    const [aqiResult, weatherResult] = await Promise.allSettled([
      fetch(`/api/aqi?city=${encodeURIComponent(p.city)}`).then(r => r.json().then(d => ({ ok: r.ok, d }))),
      fetch(`/api/weather?city=${encodeURIComponent(p.city)}`).then(r => r.json().then(d => ({ ok: r.ok, d }))),
    ])

    setAqiLoading(false); setWeatherLoading(false)

    let aqiValue = null
    if (aqiResult.status === 'fulfilled' && aqiResult.value.ok) {
      aqiValue = aqiResult.value.d.aqi
      setAqi(aqiValue)
    } else {
      setAqiError(aqiResult.value?.d?.error || 'Could not load air quality data.')
    }

    let weatherData = null
    if (weatherResult.status === 'fulfilled' && weatherResult.value.ok) {
      weatherData = weatherResult.value.d
      setWeather(weatherData)
    } else {
      setWeatherError(weatherResult.value?.d?.error || 'Could not load weather data.')
    }

    // Only ask the AI once we have at least one real data source.
    if (aqiValue == null && !weatherData) return

    setAdvisoryLoading(true)
    try {
      const { label: aqiCategory } = classifyAqi(aqiValue)
      const { label: heatCategory } = classifyHeat(weatherData?.feelsLikeC)

      const res = await fetch('/api/advisory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          city: p.city,
          aqi: aqiValue ?? 0,
          aqiCategory,
          tempC: weatherData?.tempC ?? null,
          feelsLikeC: weatherData?.feelsLikeC ?? null,
          heatCategory,
          role: p.roleLabel,
          location: p.locationLabel,
          date: new Date().toDateString(),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to generate advisory.')
      setAdvisory(data)
    } catch (err) {
      setAdvisoryError(err.message)
    }
    setAdvisoryLoading(false)
  }, [])

  useEffect(() => {
    if (profile) fetchData(profile)
  }, [profile, fetchData])

  function handleOnboardingComplete(p) {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(p))
    setProfile(p)
  }

  function handleChangeSettings() {
    setProfile(null)
  }

  const dateLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  })

  return (
    <div className="min-h-screen flex flex-col">
      <Header onChangeSettings={handleChangeSettings} hasProfile={!!profile} />

      <main className="flex-1">
        {!profile ? (
          <Onboarding onComplete={handleOnboardingComplete} />
        ) : (
          <div className="max-w-3xl mx-auto px-5 py-8 space-y-5 animate-fadeUp">
            <Hero city={profile.city} dateLabel={dateLabel} />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <RiskBadge aqi={aqi} loading={aqiLoading} error={aqiError} />
              <HeatBadge
                tempC={weather?.tempC}
                feelsLikeC={weather?.feelsLikeC}
                loading={weatherLoading}
                error={weatherError}
              />
            </div>

            <AdvisoryCard advisory={advisory} loading={advisoryLoading} error={advisoryError} profile={profile} />
            <CommunityReports city={profile.city} />
            <About />
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
