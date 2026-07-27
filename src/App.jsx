import { useState, useEffect, useCallback } from 'react'
import Header from './components/Header'
import NavTabs from './components/NavTabs'
import Onboarding from './components/Onboarding'
import Dashboard from './pages/Dashboard'
import Insights from './pages/Insights'
import Activity from './pages/Activity'
import Settings from './pages/Settings'
import About from './pages/About'
import Footer from './components/Footer'
import { classifyAqi, classifyHeat } from './constants'

const PROFILE_KEY = 'saans_profile'

export default function App() {
  const [profile, setProfile] = useState(() => {
    try { return JSON.parse(localStorage.getItem(PROFILE_KEY)) } catch { return null }
  })
  const [page, setPage] = useState('dashboard')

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

  function handleSettingsSave(p) {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(p))
    setProfile(p)
    setPage('dashboard')
  }

  function handleChangeSettings() {
    setPage('settings')
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header hasProfile={false} />
        <main className="flex-1">
          <Onboarding onComplete={handleOnboardingComplete} />
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header onChangeSettings={handleChangeSettings} hasProfile={true} />
      <NavTabs current={page} onChange={setPage} />

      <main className="flex-1">
        {page === 'dashboard' && (
          <Dashboard
            profile={profile}
            aqi={aqi} aqiLoading={aqiLoading} aqiError={aqiError}
            weather={weather} weatherLoading={weatherLoading} weatherError={weatherError}
            advisory={advisory} advisoryLoading={advisoryLoading} advisoryError={advisoryError}
          />
        )}
        {page === 'insights' && <Insights />}
        {page === 'activity' && <Activity currentCity={profile.city} />}
        {page === 'settings' && <Settings profile={profile} onSave={handleSettingsSave} />}
        {page === 'about' && <About />}
      </main>

      <Footer />
    </div>
  )
}
