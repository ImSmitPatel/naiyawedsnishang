import { PRE_WEDDING_DAYS } from '../data/wedding.js'
import DayJourney from './DayJourney.jsx'
import { SectionHeading } from './Ornaments.jsx'

export default function EventTimeline({ t, language }) {
  return (
    <section id="events" aria-labelledby="events-title" className="section bg-beige">
      <div className="wrap">
        <SectionHeading id="events-title" intro={t.events.intro}>{t.events.heading}</SectionHeading>
        <div className="journey">
          {PRE_WEDDING_DAYS.map((day, i) => <DayJourney key={day.date} day={day} firstSide={i} t={t} language={language} />)}
        </div>
      </div>
    </section>
  )
}
