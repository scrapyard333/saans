import { LayoutDashboard, BookOpen, NotebookText, SlidersHorizontal, Info, Map, Bot } from 'lucide-react'
import { t } from '../i18n'

const TABS = [
  { id: 'dashboard', label: 'today', icon: LayoutDashboard },
  { id: 'map', label: 'map', icon: Map },
  { id: 'ask', label: 'ask', icon: Bot },
  { id: 'insights', label: 'insights', icon: BookOpen },
  { id: 'activity', label: 'activity', icon: NotebookText },
  { id: 'settings', label: 'settings', icon: SlidersHorizontal },
  { id: 'about', label: 'about', icon: Info },
]

export default function NavTabs({ current, onChange, lang = 'en' }) {
  return (
    <nav className="sticky top-[65px] z-10 bg-sand/95 backdrop-blur border-b border-ink/5">
      <div className="max-w-3xl mx-auto px-3 flex overflow-x-auto no-scrollbar">
        {TABS.map((tab) => {
          const Icon = tab.icon
          const active = current === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => onChange(tab.id)}
              className={`flex items-center gap-1.5 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors
                ${active
                  ? 'border-amber text-white'
                  : 'border-transparent text-teal-100/60 hover:text-white'}`}
            >
              <Icon className="w-4 h-4" />
              {t(lang, tab.label)}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
