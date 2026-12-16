import { Navigation, RotateCcw } from 'lucide-react'
import Greeting from '../components/Greeting.jsx'
import { RECEPTION } from './data.js'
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

/** Section 2: the same invitation, at rest beside the pond. */
export default function ReceptionInvite({ t, language, guestName, onReplay }) {
  const c = t.invite
  return (
    <section id="invite" aria-labelledby="invite-title" className="still">
      <Pond className="still-pond" plants={PLANTS} take={1} horizon={0.62} rain={0} dust={0} />
      <img src={leafWide} alt="" className="still-leaf is-left" />
      <img src={leafFold} alt="" className="still-leaf is-right" />
      <div className="still-frame" aria-hidden="true" />
      <div className="still-words">
        <Greeting text={guestName ? c.greeting : c.greetingFallback} name={guestName} />
        <p className="gilt">{c.families}</p>
        <h1 id="invite-title">
          <span className="sr-only">{t.couple.bride} {t.couple.and} {t.couple.groom}</span>
          <Names />
        </h1>
        <p className="gilt">{c.before}</p>
        <h2 className="gilt huge">{c.event}</h2>
        {c.after && <p className="gilt">{c.after}</p>}
        <p className="cursive big spaced"><DateLine t={t} language={language} /></p>
        <p className="gilt">{c.time}</p>
        <p className="cursive big spaced">{c.venue}</p>
        <p className="gilt">{c.city}</p>
        <div className="still-actions">
          <a href={RECEPTION.mapUrl} target="_blank" rel="noreferrer" className="still-button is-solid">
            <Navigation size={18} aria-hidden="true" /> {c.directions}
          </a>
          <button type="button" onClick={onReplay} className="still-button">
            <RotateCcw size={18} aria-hidden="true" /> {c.replay}
          </button>
        </div>
      </div>
    </section>
  )
}
