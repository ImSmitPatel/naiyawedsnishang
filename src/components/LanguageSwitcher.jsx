import { buildPath } from '../utils/guestName.js'

const OPTIONS = [
  { code: 'en', label: 'English' },
  { code: 'gu', label: 'ગુજરાતી' },
]

export default function LanguageSwitcher({ t, language, slug, base, onLanguageChange }) {
  return (
    <div role="group" aria-label={t.nav.language} className="flex rounded-full border border-gold/70 bg-peacock-deep/85 p-0.5">
      {OPTIONS.map(({ code, label }) => {
        const active = code === language
        return (
          <a
            key={code}
            href={buildPath(code, slug, base)}
            lang={code}
            hrefLang={code}
            aria-current={active ? 'true' : undefined}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return
              e.preventDefault()
              if (!active) onLanguageChange(code)
            }}
            className={`flex min-h-10 items-center rounded-full px-3.5 text-base leading-none transition-colors ${active ? 'bg-gold font-semibold text-peacock-deep' : 'text-gold hover:text-white'}`}
          >
            <span className="translate-y-px">{label}</span>
          </a>
        )
      })}
    </div>
  )
}
