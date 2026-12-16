import { useCallback, useState } from 'react'
import Navbar from '../components/Navbar.jsx'
import { useGuestRoute } from '../utils/useGuestRoute.js'
import { useMusic } from '../utils/useMusic.js'
import track from './background.mp3'
import en from './en.json'
import gu from './gu.json'
import ReceptionCover from './ReceptionCover.jsx'
import ReceptionInvite from './ReceptionInvite.jsx'

const TRANSLATIONS = { en, gu }

/** The reception invitation: a separate page that neither links to the wedding invitation nor is linked from it. */
export default function ReceptionPage() {
  const { t, language, slug, base, guestName, changeLanguage } = useGuestRoute(TRANSLATIONS)
  const music = useMusic(track)
  const [replays, setReplays] = useState(0)

  const replay = useCallback(() => {
    setReplays((n) => n + 1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  return (
    <>
      <Navbar t={t} language={language} slug={slug} base={base} music={music} onLanguageChange={changeLanguage} />
      <main>
        <ReceptionCover t={t} language={language} guestName={guestName} replays={replays} />
        <ReceptionInvite t={t} language={language} guestName={guestName} onReplay={replay} />
      </main>
    </>
  )
}
