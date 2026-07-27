import Hero from '../components/Hero'
import RiskBadge from '../components/RiskBadge'
import HeatBadge from '../components/HeatBadge'
import AdvisoryCard from '../components/AdvisoryCard'
import CommunityReports from '../components/CommunityReports'

export default function Dashboard({ profile, aqi, aqiLoading, aqiError, weather, weatherLoading, weatherError, advisory, advisoryLoading, advisoryError }) {
  const dateLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  })

  return (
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
    </div>
  )
}
