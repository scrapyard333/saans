import { useState } from 'react'
import { QUICK_CITIES, ROLES, LOCATIONS } from '../constants'
import IconFor from './IconFor'
import LocateButton from './LocateButton'

function ChipGroup({ options, value, onChange, otherValue, onOtherChange }) {
  const isOtherSelected = value === 'other'
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = value === opt.id
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChange(opt.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium border transition-all
                ${active
                  ? 'bg-teal text-white border-teal shadow-sm'
                  : 'bg-white text-ink/70 border-ink/10 hover:border-teal/40 hover:text-ink'}`}
            >
              <IconFor name={opt.icon} className="w-4 h-4" />
              {opt.label}
            </button>
          )
        })}
      </div>
      {isOtherSelected && (
        <input
          type="text"
          placeholder="Type your own..."
          value={otherValue}
          onChange={(e) => onOtherChange(e.target.value)}
          className="mt-2 w-full px-3.5 py-2 rounded-xl border border-ink/10 text-sm focus:border-teal outline-none"
        />
      )}
    </div>
  )
}

export default function Onboarding({ onComplete, initial }) {
  const [city, setCity] = useState(initial?.city || '')
  const [cityInput, setCityInput] = useState(initial?.city || '')
  const [role, setRole] = useState(initial?.role || '')
  const [roleOther, setRoleOther] = useState(initial?.roleOther || '')
  const [location, setLocation] = useState(initial?.location || '')
  const [locationOther, setLocationOther] = useState(initial?.locationOther || '')

  const finalRole = role === 'other' ? roleOther : ROLES.find(r => r.id === role)?.label
  const finalLocation = location === 'other' ? locationOther : LOCATIONS.find(l => l.id === location)?.label
  const finalCity = cityInput.trim()

  const canSubmit = finalCity && role && (role !== 'other' || roleOther.trim()) &&
    location && (location !== 'other' || locationOther.trim())

  function handleSubmit() {
    if (!canSubmit) return
    onComplete({
      city: finalCity,
      role, roleOther, roleLabel: finalRole,
      location, locationOther, locationLabel: finalLocation,
    })
  }

  return (
    <div className="max-w-3xl mx-auto px-5 py-10 animate-fadeUp">
      <div className="mb-8 text-center">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink mb-2">
          A few quick things about you
        </h1>
        <p className="text-ink/60 text-sm sm:text-base">
          Saans tailors its advice to your city, your role, and where you are right now — this takes 20 seconds.
        </p>
      </div>

      <div className="space-y-7 bg-white rounded-2xl border border-ink/5 shadow-sm p-6">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-semibold text-ink">Your city</label>
            <LocateButton onDetected={(c) => { setCity(c); setCityInput(c) }} />
          </div>
          <input
            type="text"
            placeholder="Type any city in Pakistan..."
            value={cityInput}
            onChange={(e) => { setCityInput(e.target.value); setCity(e.target.value) }}
            className="w-full px-4 py-2.5 rounded-xl border border-ink/10 text-sm focus:border-teal outline-none mb-2.5"
          />
          <div className="flex flex-wrap gap-2">
            {QUICK_CITIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => { setCity(c); setCityInput(c) }}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all
                  ${cityInput === c
                    ? 'bg-teal-light text-teal-dark border-teal/40'
                    : 'bg-white text-ink/60 border-ink/10 hover:border-teal/40'}`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-ink mb-2">Who are you?</label>
          <ChipGroup options={ROLES} value={role} onChange={setRole} otherValue={roleOther} onOtherChange={setRoleOther} />
        </div>

        <div>
          <label className="block text-sm font-semibold text-ink mb-2">Where are you right now?</label>
          <ChipGroup options={LOCATIONS} value={location} onChange={setLocation} otherValue={locationOther} onOtherChange={setLocationOther} />
        </div>

        <button
          onClick={handleSubmit}
          disabled={!canSubmit}
          className="w-full py-3 rounded-xl bg-teal text-white font-semibold text-sm hover:bg-teal-dark transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
        >
          Show me my air, right now
        </button>
      </div>
    </div>
  )
}
