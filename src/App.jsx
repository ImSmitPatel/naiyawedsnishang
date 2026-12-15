import { useCallback, useEffect, useState } from 'react'
import InvitationPage from './pages/InvitationPage.jsx'
import en from './translations/en.json'
import gu from './translations/gu.json'
import { buildPath, parsePath } from './utils/guestName.js'

const TRANSLATIONS = { en, gu }

export default function App() {
  const [route, setRoute] = useState(() => parsePath(window.location.pathname))
  const { language, slug, guestName, path } = route
  const t = TRANSLATIONS[language]

  useEffect(() => {
    const sync = () => setRoute(parsePath(window.location.pathname))
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  // Tidy incomplete or unknown URLs (/, /fr/amit-patel) without losing the guest.
  useEffect(() => {
    if (window.location.pathname !== path) {
      window.history.replaceState(null, '', path + window.location.search + window.location.hash)
    }
  }, [path])

  useEffect(() => {
    document.documentElement.lang = language
    document.title = t.meta.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.meta.description)
  }, [language, t])

  // Keeps the guest and the scroll position; only the language changes.
  const changeLanguage = useCallback(
    (next) => {
      const nextPath = buildPath(next, slug)
      window.history.pushState(null, '', nextPath)
      setRoute(parsePath(nextPath))
    },
    [slug],
  )

  return <InvitationPage t={t} language={language} slug={slug} guestName={guestName} onLanguageChange={changeLanguage} />
}
