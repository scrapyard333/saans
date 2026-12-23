import { useState, useEffect, useCallback } from 'react'
import Header from './components/Header'
import NavTabs from './components/NavTabs'
import Onboarding from './components/Onboarding'
import Dashboard from './pages/Dashboard'
import Insights from './pages/Insights'
import Activity from './pages/Activity'
import Settings from './pages/Settings'
import About from './pages/About'
import MapPage from './pages/MapPage'
import AskPage from './pages/AskPage'
import { fallbackAdvisory } from './constants'
import Footer from './components/Footer'
import { classifyAqi, classifyHeat } from './constants'

const PROFILE_KEY = 'saans_profile'
async function timedFetch(url, ms = 10000) {
  const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), ms)
  try { const r = await fetch(url, { signal: ctrl.signal }); return { ok: r.ok, d: await r.json() } }
  finally { clearTimeout(timer) }
}

export default function App() {
  const [profile, setProfile] = useState(() => {
    try { return JSON.parse(localStorage.getItem(PROFILE_KEY)) } catch { return null }
  })
  const [page, setPage] = useState('dashboard')
  const [lang, setLang] = useState(() => localStorage.getItem('saans_lang') || 'en')
  const [stale, setStale] = useState(false)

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
      timedFetch(`/api/aqi?city=${encodeURIComponent(p.city)}`),
      timedFetch(`/api/weather?city=${encodeURIComponent(p.city)}`),
    ])

    setAqiLoading(false); setWeatherLoading(false)

    let aqiValue = null
    if (aqiResult.status === 'fulfilled' && aqiResult.value.ok) {
      aqiValue = Number.isFinite(Number(aqiResult.value.d.aqi)) && Number(aqiResult.value.d.aqi) >= 1 ? Number(aqiResult.value.d.aqi) : null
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

    if (aqiValue != null || weatherData) { try { localStorage.setItem('saans_last', JSON.stringify({ city: p.city, aqi: aqiValue, weather: weatherData, at: Date.now() })) } catch {} setStale(false) }
    if (aqiValue == null && !weatherData) {
      try { const last = JSON.parse(localStorage.getItem('saans_last')); if (last?.city === p.city) { setAqi(last.aqi); setWeather(last.weather); setStale(true); setAqiError(null); setWeatherError(null) } } catch {}
      return
    }

    setAdvisoryLoading(true)
    try {
      const { label: aqiCategory } = classifyAqi(aqiValue)
      const { label: heatCategory } = classifyHeat(weatherData?.feelsLikeC)

      const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), 15000)
      const res = await fetch('/api/advisory', { signal: ctrl.signal,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          city: p.city,
          aqi: aqiValue,
          aqiCategory,
          tempC: weatherData?.tempC ?? null,
          feelsLikeC: weatherData?.feelsLikeC ?? null,
          heatCategory,
          role: p.roleLabel,
          location: p.locationLabel,
          date: new Date().toDateString(),
        }),
      })
      const data = await res.json().finally(() => clearTimeout(timer))
      if (!res.ok) throw new Error(data.error || 'Failed to generate advisory.')
      setAdvisory(data)
    } catch {
      setAdvisory(fallbackAdvisory({ city: p.city, aqi: aqiValue, feelsLikeC: weatherData?.feelsLikeC, role: p.roleLabel, location: p.locationLabel }))
      setAdvisoryError('Live AI was slow, so instant guidance is shown. Tap Retry for AI advice.')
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

  function changeLang(l) { setLang(l); localStorage.setItem('saans_lang', l) }
  function handleChangeSettings() {
    setPage('settings')
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header hasProfile={false} lang={lang} onLang={changeLang} />
        <main className="flex-1">
          <Onboarding onComplete={handleOnboardingComplete} />
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header onChangeSettings={handleChangeSettings} hasProfile={true} lang={lang} onLang={changeLang} />
      <NavTabs current={page} onChange={setPage} lang={lang} />

      <main className="flex-1">
        {page === 'dashboard' && (
          <Dashboard
            profile={profile}
            aqi={aqi} aqiLoading={aqiLoading} aqiError={aqiError}
            weather={weather} weatherLoading={weatherLoading} weatherError={weatherError}
            advisory={advisory} advisoryLoading={advisoryLoading} advisoryError={advisoryError}
            lang={lang} stale={stale} onRetry={() => fetchData(profile)}
          />
        )}
        {page === 'map' && <MapPage profile={profile} lang={lang} onSelectCity={(city) => handleSettingsSave({ ...profile, city })} />}
        {page === 'ask' && <AskPage profile={profile} aqi={aqi} weather={weather} lang={lang} />}
        {page === 'insights' && <Insights />}
        {page === 'activity' && <Activity currentCity={profile.city} />}
        {page === 'settings' && <Settings profile={profile} onSave={handleSettingsSave} />}
        {page === 'about' && <About />}
      </main>

      <Footer />
    </div>
  )
}
