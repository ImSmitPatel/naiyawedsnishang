import EventTimeline from '../components/EventTimeline.jsx'
import FamilySection from '../components/FamilySection.jsx'
import Footer from '../components/Footer.jsx'
import Hero from '../components/Hero.jsx'
import Navbar from '../components/Navbar.jsx'
import PersonalizedInvitation from '../components/PersonalizedInvitation.jsx'
import VenueSection from '../components/VenueSection.jsx'
import WeddingInvitation from '../components/WeddingInvitation.jsx'
import { useMusic } from '../utils/useMusic.js'

export default function InvitationPage({ t, language, slug, guestName, onLanguageChange }) {
  const music = useMusic()
  return (
    <>
      <Navbar t={t} language={language} slug={slug} music={music} onLanguageChange={onLanguageChange} />
      <main>
        <Hero t={t} language={language} />
        <PersonalizedInvitation t={t} language={language} guestName={guestName} />
        <EventTimeline t={t} language={language} />
        <WeddingInvitation t={t} language={language} />
        <VenueSection t={t} language={language} />
        <FamilySection t={t} />
      </main>
      <Footer t={t} />
    </>
  )
}
