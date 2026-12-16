import { useCallback, useEffect, useState } from 'react'
import { buildPath, parsePath } from './guestName.js'

/** Language and guest from the address, kept in step with it, plus the words for that language. */
export function useGuestRoute(translations) {
  const [route, setRoute] = useState(() => parsePath(window.location.pathname))
  const { language, slug, base, path } = route
  const t = translations[language]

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
      const nextPath = buildPath(next, slug, base)
      window.history.pushState(null, '', nextPath)
      setRoute(parsePath(nextPath))
    },
    [slug, base],
  )

  return { ...route, t, changeLanguage }
}
