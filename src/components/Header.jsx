import { Wind } from 'lucide-react'

import { t } from '../i18n'
export default function Header({ onChangeSettings, hasProfile, lang = 'en', onLang }) {
  return (
    <header className="sticky top-0 z-20 bg-sand/90 backdrop-blur border-b border-ink/5">
      <div className="max-w-3xl mx-auto px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="relative w-9 h-9 rounded-full bg-teal flex items-center justify-center">
            <Wind className="w-5 h-5 text-white" strokeWidth={2.5} />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display font-bold text-lg text-ink">Saans</span>
            <span className="text-[11px] text-ink/50">breathe smart</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => onLang?.(lang === 'en' ? 'ur' : 'en')} className="text-sm font-semibold text-teal-dark px-3 py-1.5 rounded-full border border-teal/30 hover:bg-teal-light" aria-label="Toggle language">{lang === 'en' ? 'اردو' : 'English'}</button>
        {hasProfile && (
          <button
            onClick={onChangeSettings}
            className="text-sm font-medium text-teal hover:text-teal-dark transition-colors px-3 py-1.5 rounded-full border border-teal/30 hover:bg-teal-light"
          >
            {t(lang, 'changeDetails')}
          </button>
        )}
        </div>
      </div>
    </header>
  )
}
