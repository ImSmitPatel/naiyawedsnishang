import InvitationPage from './pages/InvitationPage.jsx'
import en from './translations/en.json'
import gu from './translations/gu.json'
import { useGuestRoute } from './utils/useGuestRoute.js'

const TRANSLATIONS = { en, gu }

export default function App() {
  const { t, language, slug, guestName, changeLanguage } = useGuestRoute(TRANSLATIONS)
  return <InvitationPage t={t} language={language} slug={slug} guestName={guestName} onLanguageChange={changeLanguage} />
}
