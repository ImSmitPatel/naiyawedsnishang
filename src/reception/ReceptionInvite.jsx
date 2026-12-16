import { MapPin, Phone, RotateCcw } from 'lucide-react'
import Greeting from '../components/Greeting.jsx'
import { HOST_PHONES, RECEPTION } from './data.js'
import { CardArt } from '../components/Ornaments.jsx'
import leafFold from './art/leaf-fold.webp'
import leafWide from './art/leaf-wide.webp'
import DateLine from './DateLine.jsx'
import Names from './Names.jsx'
import Pond from './pond/Pond.jsx'

const PLANTS = [
  { art: 'fold', w: 50, r: 4, y: 0.3, depth: 0.1 },
  { art: 'wide', w: 48, x: 5, y: 0.36, depth: 0.12, lean: 2 },
  { art: 'open', w: 44, r: 16, y: 0.64, depth: 0.4, lean: 2, bloom: [0.2, 1, 3, 26] },
  { art: 'full', w: 60, x: 26, y: 0.74, depth: 0.8, lean: 1, bloom: [0.2, 1, 1, 26] },
]

/** Lord Ganesh seated in a lotus, as at the top of the reception card. */
function LotusGanesh({ label }) {
  return (
    <div className="lotus-ganesh">
      <svg viewBox="-130 -128 260 150" aria-hidden="true">
        {[-78, 78, -52, 52, -27, 27, 0].map((a) => (
          <path key={a} d="M0 0C-38-30-34-82 0-118 34-82 38-30 0 0Z" transform={`translate(${a * 0.22})rotate(${a})`} />
        ))}
      </svg>
      <CardArt name="ganesh" label={label} className="lotus-ganesh-figure" />
    </div>
  )
}

/** Section 2: the same invitation, at rest beside the pond. */
export default function ReceptionInvite({ t, language, guestName, onReplay }) {
  const c = t.still
  return (
    <section id="invite" aria-labelledby="invite-title" className="still">
      <Pond className="still-pond" plants={PLANTS} take={1} horizon={0.62} rain={0} dust={0} />
      <img src={leafWide} alt="" className="still-leaf is-left" />
      <img src={leafFold} alt="" className="still-leaf is-right" />
      <div className="still-frame" aria-hidden="true" />
      <div className="still-words">
        <LotusGanesh label={t.ganesh} />
        <h1 id="invite-title" className="cursive huge">{t.invite.eventName}</h1>
        <Greeting text={guestName ? t.invite.greeting : t.invite.greetingFallback} name={guestName} />
        <p>{c.opening}</p>
        <p>{c.bride}</p>
        <h2>
          <span className="sr-only">{t.couple.bride} {t.couple.and} {t.couple.groom}</span>
          <Names />
        </h2>
        <p>{c.groom}</p>
        <p>{c.journey}</p>
        <p className="still-request">{c.request}</p>

        <div className="still-plaques">
          <div className="plaque">
            <p className="cursive big"><DateLine t={t} language={language} /></p>
            <p className="plaque-label">{c.timeLabel}</p>
            <p>{t.invite.time}</p>
          </div>
          <a href={RECEPTION.mapUrl} target="_blank" rel="noreferrer" className="plaque">
            <span className="plaque-label">{c.venueLabel}</span>
            <span className="cursive big">{t.invite.venue}</span>
            <span>{t.invite.city}</span>
            <span className="plaque-tap"><MapPin size={17} aria-hidden="true" /> {c.location}</span>
          </a>
        </div>

        <h2 className="cursive big">{c.hostsTitle}</h2>
        {c.hostsNote && <p className="plaque-label">{c.hostsNote}</p>}
        <div className="still-hosts">
          {c.hosts.map((host, i) => (
            <div key={host.name}>
              <p className="host-name">{host.name}</p>
              {host.roles.map((role) => <p key={role} className="host-role">{role}</p>)}
              {host.family.map((name) => <p key={name}>{name}</p>)}
              {host.place && <p>{host.place}</p>}
              <a href={`tel:${HOST_PHONES[i]}`} aria-label={c.call.replace('{name}', host.name)} className="host-phone">
                <Phone size={16} aria-hidden="true" /> {host.phone}
              </a>
            </div>
          ))}
        </div>
        <p>{c.home}</p>

        <button type="button" onClick={onReplay} className="still-button">
          <RotateCcw size={18} aria-hidden="true" /> {t.invite.replay}
        </button>
      </div>
    </section>
  )
}
