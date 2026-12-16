import track from '../assets/music/background.mp3'
import EventTimeline from '../components/EventTimeline.jsx'
import FamilySection, { ExtendedFamilySection } from '../components/FamilySection.jsx'
import Footer from '../components/Footer.jsx'
import Hero from '../components/Hero.jsx'
import Navbar from '../components/Navbar.jsx'
import PersonalizedInvitation from '../components/PersonalizedInvitation.jsx'
import VenueSection from '../components/VenueSection.jsx'
import WeddingInvitation from '../components/WeddingInvitation.jsx'
import { IS_PDF } from '../utils/isPdf.js'
import { useMusic } from '../utils/useMusic.js'

export default function InvitationPage({ t, language, slug, guestName, onLanguageChange }) {
  const music = useMusic(track)
  return (
    <>
      <Navbar t={t} language={language} slug={slug} music={music} onLanguageChange={onLanguageChange} />
      <main>
        <Hero t={t} language={language} />
        {/* The toran hangs under the cover; the PDF does not show it and keeps its earlier page spacing. */}
        <FamilySection t={t} first={!IS_PDF} />
        <PersonalizedInvitation t={t} language={language} guestName={guestName} first={IS_PDF} />
        <EventTimeline t={t} language={language} />
        <WeddingInvitation t={t} language={language} />
        {IS_PDF && <ExtendedFamilySection t={t} />}
        <VenueSection t={t} language={language} />
      </main>
      <Footer t={t} />
    </>
  )
}
