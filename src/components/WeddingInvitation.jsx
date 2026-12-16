import { useRef } from 'react'
import { MapPin } from 'lucide-react'
import { WEDDING_DAY } from '../data/wedding.js'
import { dateParts, formatTime, sortByTime } from '../utils/dateUtils.js'
import { IS_PDF } from '../utils/isPdf.js'
import Countdown from './Countdown.jsx'
import CoupleNames from './CoupleNames.jsx'
import { CardArt, PeacockFan } from './Ornaments.jsx'
import TailWag from './TailWag.jsx'

export default function WeddingInvitation({ t, language }) {
  const fan = useRef(null)
  const { day, month, year, weekday } = dateParts(WEDDING_DAY.date, language, t)
  return (
    <section id="wedding" aria-labelledby="wedding-title" className="section bg-mist">
      <div className="wrap">
        <article className="wedding-card reveal">
          <div className="wedding-emblem">
            <PeacockFan ref={fan} />
            <CardArt name="monogram" className="wedding-monogram text-gold" />
          </div>
          {!IS_PDF && <TailWag fan={fan} />}
          <div className="relative px-5 pb-12 md:px-12 md:pb-16">
            <p className="text-xl text-gold">{t.wedding.eyebrow}</p>
            <CoupleNames as="h2" id="wedding-title" className="wedding-names" />
            <p className="wedding-date">{weekday}, {day} {month} {year}</p>
            <p className="mt-1 text-white/85">{t.events.samvat}, {t.events.tithi[WEDDING_DAY.date]}</p>

            <ol className="wedding-schedule" aria-label={t.wedding.scheduleLabel}>
              {sortByTime(WEDDING_DAY.events).map((event) => (
                <li key={event.id}>
                  <span className="event-name text-gold">{t.events.names[event.id]}</span>
                  <time className="text-xl" dateTime={`${WEDDING_DAY.date}T${event.time}+05:30`}>{formatTime(event.time, language)}</time>
                </li>
              ))}
            </ol>

            <p className="mt-9 inline-flex items-center gap-2.5 text-left text-xl font-semibold">
              <MapPin size={22} className="shrink-0 text-gold" aria-hidden="true" />
              <span className="sr-only">{t.events.venueLabel}: </span>
              {t.venues.names[WEDDING_DAY.venue]}
            </p>

            {!IS_PDF && <Countdown t={t} language={language} />}
          </div>
        </article>
      </div>
    </section>
  )
}
