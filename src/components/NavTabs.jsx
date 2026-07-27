import { LayoutDashboard, BookOpen, NotebookText, SlidersHorizontal, Info } from 'lucide-react'

const TABS = [
  { id: 'dashboard', label: 'Today', icon: LayoutDashboard },
  { id: 'insights', label: 'Insights', icon: BookOpen },
  { id: 'activity', label: 'Activity', icon: NotebookText },
  { id: 'settings', label: 'Settings', icon: SlidersHorizontal },
  { id: 'about', label: 'About', icon: Info },
]

export default function NavTabs({ current, onChange }) {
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
                  ? 'border-teal text-teal-dark'
                  : 'border-transparent text-ink/45 hover:text-ink/70'}`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
