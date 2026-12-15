import { MapPin, Navigation } from 'lucide-react'
import { mapEmbedUrl, VENUES } from '../data/wedding.js'
import { dateParts } from '../utils/dateUtils.js'
import { SectionHeading } from './Ornaments.jsx'

function VenueMap({ t, language }) {
  return (
    <div className="reveal mt-12 md:mt-16">
      <h3 className="mb-5 text-center font-display text-2xl text-peacock">{t.venues.mapHeading}</h3>
      <iframe
        src={mapEmbedUrl(language)}
        title={t.venues.mapTitle}
        loading="lazy"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        className="block h-96 w-full rounded-2xl border border-gold bg-white md:h-[30rem]"
      />
    </div>
  )
}

export default function VenueSection({ t, language }) {
  return (
    <section id="venues" aria-labelledby="venues-title" className="section bg-beige">
      <div className="wrap">
        <SectionHeading id="venues-title" intro={t.venues.intro}>{t.venues.heading}</SectionHeading>
        <ul className="grid gap-6 md:grid-cols-3">
          {VENUES.map((venue) => {
            const { day, month, year, weekday } = dateParts(venue.date, language, t)
            const name = t.venues.names[venue.id]
            return (
              <li key={venue.id} className="venue-card reveal">
                <MapPin size={30} className="text-gold-dark" aria-hidden="true" />
                <h3 className="text-2xl leading-tight font-semibold text-peacock">{name}</h3>
                <p>{weekday}, {day} {month} {year}</p>
                <div className="mt-auto pt-3">
                  {venue.mapUrl ? (
                    <a href={venue.mapUrl} target="_blank" rel="noreferrer" aria-label={t.venues.directionsTo.replace('{venue}', name)} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-peacock px-6 text-white hover:bg-teal-dark">
                      <Navigation size={18} aria-hidden="true" /> {t.venues.directions}
                    </a>
                  ) : (
                    <p className="text-base text-teal-dark">{t.venues.pending}</p>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
        <VenueMap t={t} language={language} />
      </div>
    </section>
  )
}
