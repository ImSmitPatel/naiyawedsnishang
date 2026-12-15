import { House, MapPin } from 'lucide-react'
import { dateParts, formatTime, sortByTime } from '../utils/dateUtils.js'
import { useSeen } from '../utils/useSeen.js'
import CeremonyArt from './CeremonyArt.jsx'
import { FeatherRing } from './Ornaments.jsx'

function Ceremony({ event, date, side, t, language }) {
  const [ref, seen] = useSeen(0.55)
  return (
    <li ref={ref} className={`stop stop-${side} ${seen ? 'is-seen' : ''}`}>
      <div className="stop-picture"><CeremonyArt id={event.id} /></div>
      <div className="stop-text">
        <span className="stop-name">{t.events.names[event.id]}</span>
        <time dateTime={`${date}T${event.time}+05:30`}>{formatTime(event.time, language)}</time>
      </div>
    </li>
  )
}

/** One day: feathers open around the date, then a vine grows from ceremony to ceremony. */
export default function DayJourney({ day, firstSide, t, language }) {
  const [ref, seen] = useSeen(0.45)
  const { day: number, month, year, weekday } = dateParts(day.date, language, t)
  const Icon = day.venue === 'home' ? House : MapPin
  return (
    <article className="journey-day">
      <header ref={ref} className={`journey-date ${seen ? 'is-seen' : ''}`}>
        <div className="medallion">
          <FeatherRing />
          <h3>
            <span className="block">{weekday}</span>
            <span className="medallion-number">{number}</span>
            <span className="block">{month} {year}</span>
          </h3>
        </div>
        <p className="mt-3 text-lg text-teal-dark">{t.events.samvat}, {t.events.tithi[day.date]}</p>
        <p className="journey-venue">
          <Icon size={22} className="shrink-0 text-gold-dark" aria-hidden="true" />
          <span className="sr-only">{t.events.venueLabel}: </span>
          {t.venues.names[day.venue]}
        </p>
      </header>
      <ol>
        {sortByTime(day.events).map((event, i) => (
          <Ceremony key={event.id} event={event} date={day.date} side={(i + firstSide) % 2 ? 'left' : 'right'} t={t} language={language} />
        ))}
      </ol>
    </article>
  )
}
