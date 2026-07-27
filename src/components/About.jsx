export default function About() {
  return (
    <div className="rounded-2xl bg-teal-light border border-teal/10 p-6">
      <h3 className="font-display font-bold text-teal-dark mb-2">Why Saans exists</h3>
      <p className="text-sm text-ink/70 leading-relaxed">
        Air quality apps in Pakistan show a number and stop there. But a "Moderate" reading means
        something very different for a student walking to school than for a doctor in a crowded
        hospital ward, or a vendor working outdoors all day. Saans reads live air quality data and
        turns it into a specific answer to one question: <span className="font-semibold text-ink">what should I actually do, right now, given who I am and where I am?</span>
      </p>
    </div>
  )
}
