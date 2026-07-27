import { useState } from 'react'
import { QUICK_CITIES, ROLES, LOCATIONS } from '../constants'
import IconFor from '../components/IconFor'
import LocateButton from '../components/LocateButton'
import { Check } from 'lucide-react'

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
                  : 'bg-white text-ink/70 border-ink/10 hover:border-teal/40'}`}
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

export default function Settings({ profile, onSave }) {
  const [city, setCity] = useState(profile.city)
  const [role, setRole] = useState(profile.role)
  const [roleOther, setRoleOther] = useState(profile.roleOther || '')
  const [location, setLocation] = useState(profile.location)
  const [locationOther, setLocationOther] = useState(profile.locationOther || '')
  const [saved, setSaved] = useState(false)

  const finalRole = role === 'other' ? roleOther : ROLES.find(r => r.id === role)?.label
  const finalLocation = location === 'other' ? locationOther : LOCATIONS.find(l => l.id === location)?.label

  function handleSave() {
    onSave({
      city, role, roleOther, roleLabel: finalRole,
      location, locationOther, locationLabel: finalLocation,
    })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="max-w-3xl mx-auto px-5 py-8 space-y-6 animate-fadeUp">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink mb-1">Settings</h1>
        <p className="text-ink/50 text-sm">Update your details anytime — changes apply the next time you check your dashboard.</p>
      </div>

      <div className="space-y-7 bg-white rounded-2xl border border-ink/5 shadow-sm p-6">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-semibold text-ink">Your city</label>
            <LocateButton onDetected={setCity} />
          </div>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-ink/10 text-sm focus:border-teal outline-none mb-2.5"
          />
          <div className="flex flex-wrap gap-2">
            {QUICK_CITIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCity(c)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all
                  ${city === c ? 'bg-teal-light text-teal-dark border-teal/40' : 'bg-white text-ink/60 border-ink/10 hover:border-teal/40'}`}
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
          onClick={handleSave}
          className="w-full py-3 rounded-xl bg-teal text-white font-semibold text-sm hover:bg-teal-dark transition-colors flex items-center justify-center gap-2"
        >
          {saved ? (<><Check className="w-4 h-4" /> Saved</>) : 'Save changes'}
        </button>
      </div>
    </div>
  )
}
