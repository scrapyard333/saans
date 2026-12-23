import { Wind, Sparkles, ShieldCheck } from 'lucide-react'

export default function About() {
  return (
    <div className="max-w-3xl mx-auto px-5 py-8 space-y-6 animate-fadeUp">
      <div className="rounded-2xl bg-ink px-6 py-8 text-center">
        <div className="w-12 h-12 rounded-full bg-teal flex items-center justify-center mx-auto mb-3">
          <Wind className="w-6 h-6 text-white" />
        </div>
        <h1 className="font-display text-2xl font-bold text-white mb-1">Saans</h1>
        <p className="text-sage/70 text-sm">breathe smart, wherever you are in Pakistan</p>
      </div>

      <div className="rounded-2xl bg-white border border-ink/5 shadow-sm p-6">
        <h2 className="font-display font-semibold text-ink mb-2">Why Saans exists</h2>
        <p className="text-sm text-ink/70 leading-relaxed mb-4">
          Air quality apps in Pakistan show a number and stop there. But a "Moderate" reading
          means something very different for a student walking to school than for a doctor in a
          crowded hospital ward, or a vendor working outdoors all day. Saans reads live air
          quality and weather data and turns it into a specific answer to one question:{' '}
          <span className="font-semibold text-ink">what should I actually do, right now, given who I am and where I am?</span>
        </p>
        <p className="text-sm text-ink/70 leading-relaxed">
          Pakistan's climate is extreme in every direction — brutal summer heat in Multan and
          Jacobabad, thick winter smog in Lahore, humid coastal stress in Karachi. Saans is built
          to be useful year-round, not just during smog season, by reasoning across heat and air
          quality together.
        </p>
      </div>

      <div className="rounded-2xl bg-white border border-ink/5 shadow-sm p-6">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-4 h-4 text-teal" />
          <h2 className="font-display font-semibold text-ink">How the AI works</h2>
        </div>
        <p className="text-sm text-ink/70 leading-relaxed">
          When your dashboard loads, Saans sends the live AQI, temperature, today's date, your
          role, and your current location to Google's Gemini model. The AI reasons across all of
          it at once — inferring the season, weighing heat and air quality together, and writing
          recommendations tailored specifically to your situation, not generic advice.
        </p>
      </div>

      <div className="rounded-2xl bg-teal-light border border-teal/10 p-6">
        <div className="flex items-center gap-2 mb-2">
          <ShieldCheck className="w-4 h-4 text-teal-dark" />
          <h2 className="font-display font-semibold text-teal-dark">A note on the guidance</h2>
        </div>
        <p className="text-xs text-ink/60 leading-relaxed">
          Saans provides general safety guidance, not medical advice. If you or someone with you
          is experiencing serious symptoms, please consult a doctor or seek emergency care.
        </p>
      </div>
    </div>
  )
}
