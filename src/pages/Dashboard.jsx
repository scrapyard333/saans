import Hero from '../components/Hero'
import RiskBadge from '../components/RiskBadge'
import HeatBadge from '../components/HeatBadge'
import EmergencyBanner from '../components/EmergencyBanner'
import AdvisoryCard from '../components/AdvisoryCard'
import CommunityReports from '../components/CommunityReports'
import QuickCheck from '../components/QuickCheck'
import { RiskScoreCard, ProtectionCard, BestTimeCard } from '../components/WowCards'

export default function Dashboard({ profile, aqi, aqiLoading, aqiError, weather, weatherLoading, weatherError, advisory, advisoryLoading, advisoryError, lang = 'en', stale, onRetry }) {
  const dateLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  })

  return (
    <div className="max-w-3xl mx-auto px-5 py-8 space-y-5 animate-fadeUp">
      <Hero city={profile.city} dateLabel={dateLabel} aqi={aqi} lang={lang} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <RiskBadge aqi={aqi} loading={aqiLoading} error={aqiError} />
        <HeatBadge
          tempC={weather?.tempC}
          feelsLikeC={weather?.feelsLikeC}
          loading={weatherLoading}
          error={weatherError}
        />
      </div>

      {stale && <p className="text-xs text-amber-700 bg-amber-light rounded-xl px-4 py-2.5">You appear offline — showing last saved data for {profile.city}.</p>}
      <RiskScoreCard aqi={aqi} feelsLikeC={weather?.feelsLikeC} profile={profile} lang={lang} />
      <EmergencyBanner aqi={aqi} feelsLikeC={weather?.feelsLikeC} />
      <ProtectionCard aqi={aqi} feelsLikeC={weather?.feelsLikeC} profile={profile} lang={lang} />
      <BestTimeCard city={profile.city} aqi={aqi} lang={lang} />

      <AdvisoryCard advisory={advisory} loading={advisoryLoading} error={advisoryError} profile={profile} lang={lang} onRetry={onRetry} aqi={aqi} feelsLikeC={weather?.feelsLikeC} />
      <CommunityReports city={profile.city} />
      <QuickCheck profile={profile} />
    </div>
  )
}
