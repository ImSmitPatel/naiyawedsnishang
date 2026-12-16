import { useEffect, useState } from 'react'
import LanguageSwitcher from './LanguageSwitcher.jsx'
import MusicButton from './MusicButton.jsx'
import { CardArt } from './Ornaments.jsx'

/** Top bar: monogram (back to the cover) music button and language switcher. */
export default function Navbar({ t, language, slug, base, music, onLanguageChange }) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`fixed inset-x-0 top-0 z-30 transition-colors duration-300 ${scrolled ? 'bg-peacock shadow-md shadow-black/15' : ''}`}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 md:px-6">
        <a href="#top" className={`text-gold transition-opacity ${scrolled ? '' : 'pointer-events-none opacity-0'}`} tabIndex={scrolled ? 0 : -1}>
          <CardArt name="monogram" label={t.couple.monogram} className="h-11" />
        </a>
        <div className="flex items-center gap-2">
          <MusicButton t={t} playing={music.playing} onToggle={music.toggle} />
          <LanguageSwitcher t={t} language={language} slug={slug} base={base} onLanguageChange={onLanguageChange} />
        </div>
      </div>
    </header>
  )
}
