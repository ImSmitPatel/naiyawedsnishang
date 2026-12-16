import { useEffect, useRef, useState } from 'react'
import Greeting from '../components/Greeting.jsx'
import { CardArt } from '../components/Ornaments.jsx'
import DateLine, { receptionDate } from './DateLine.jsx'
import Names from './Names.jsx'
import Pond from './pond/Pond.jsx'

// The pond, the same from the first scene to the last (see pond/pond.js). Two lotuses open slowly all
// through the film; two more rise out of the water, bud and bloom. The tall leaves hang over them, so
// the rain drips from one onto the other.
const PLANTS = [
  { art: 'wide', w: 50, x: 4, y: 0.21, depth: 0.1, lean: 3, turn: 5 },
  { art: 'fold', w: 58, r: 4, y: 0.235, depth: 0.12, lean: -3, turn: -4 },
  { art: 'round', w: 30, r: 1, y: 0.79, depth: 0.22 },
  { art: 'open', w: 38, x: 9, y: 0.755, depth: 0.2, lean: -3, rise: [5, 8], bloom: [0, 0.95, 14, 34] },
  { art: 'open', w: 34, x: 49, y: 0.765, depth: 0.3, lean: 2, rise: [13, 8], bloom: [0, 0.9, 22, 30] },
  { art: 'open', w: 40, r: 14, y: 0.845, depth: 0.55, lean: 2, bloom: [0.03, 1, 6, 42] },
  { art: 'full', w: 56, x: 25, y: 0.885, depth: 0.92, lean: 1, bloom: [0.03, 1, 2, 44] },
]

// The words, scene by scene: how long each stays (the last one stays for good) and where it sits
// (% from the top). Scene 0 waits for the guest's tap.
const SCENES = [
  { top: 44 },
  { ms: 7000, top: 47 },
  { ms: 7200, top: 47 },
  { ms: 7600, top: 45 },
  { ms: 7600, top: 45 },
  { ms: 7200, top: 46 },
  { top: 46 },
]
const LAST = SCENES.length - 1

function Words({ scene, t, language, guestName }) {
  const c = t.invite
  const { day, month, year, weekday } = receptionDate(t, language)
  switch (scene) {
    case 0:
      return <CardArt name="monogram" className="cover-monogram" />
    case 1:
      return (
        <>
          <Greeting text={guestName ? c.greeting : c.greetingFallback} name={guestName} />
          <p className="gilt big later spaced">{c.invited}</p>
        </>
      )
    case 2:
      return (
        <>
          {c.before && <p className="gilt big">{c.before}</p>}
          <p className="gilt huge">{c.event}</p>
          {c.after && <p className="gilt later spaced">{c.after}</p>}
        </>
      )
    case 3:
      return <Names />
    case 4:
      return (
        <>
          <p className="cursive big late">{weekday}</p>
          <p className="cursive date-day">{day}</p>
          <p className="cursive huge">{month}</p>
          <p className="cursive big">{year}</p>
          <p className="gilt later spaced">{c.time}</p>
        </>
      )
    case 5:
      return (
        <>
          <p className="cursive huge">{c.venue}</p>
          <p className="gilt later spaced">{c.city}</p>
        </>
      )
    default:
      return (
        <>
          <Names />
          <p className="gilt big late">{t.invite.eventName}</p>
          <p className="cursive big later"><DateLine t={t} language={language} /></p>
        </>
      )
  }
}

/** Section 1: the whole invitation as a short film: the words change over one rainy lotus pond. `replays` counts requests to see it again. */
export default function ReceptionCover({ t, language, guestName, replays }) {
  const [{ at, from }, setScene] = useState({ at: 0, from: null })
  const [take, setTake] = useState(0)
  const stage = useRef(null)
  const played = useRef(replays)

  const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const go = (next) => setScene((now) => ({ at: next, from: now.at }))
  const play = () => {
    go(still() ? LAST : 1)
    setTake((n) => (n === 'end' ? 1 : n + 1))
  }
  const start = () => {
    play()
    stage.current.focus({ preventScroll: true })
  }

  useEffect(() => {
    if (played.current === replays) return
    played.current = replays
    play()
  }, [replays])

  // The page is held still until the first tap (reception.css), but never for someone already further down.
  useEffect(() => {
    if (at !== 0) return
    const onScroll = () => {
      if (window.scrollY <= 80) return
      setScene({ at: LAST, from: null })
      setTake('end')
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [at])

  useEffect(() => {
    const { ms } = SCENES[at]
    if (!ms) return
    const timer = setTimeout(() => go(at + 1), ms)
    return () => clearTimeout(timer)
  }, [at, replays])

  return (
    <section id="top" ref={stage} tabIndex={-1} aria-label={t.cover.label} className={`film ${at === 0 ? 'is-waiting' : ''}`}>
      <Pond className="film-pond" plants={PLANTS} take={take} scene={at && `${at}-${replays}`} horizon={0.78} rain={1} dust={130} />
      {SCENES.map(({ top }, i) => {
        if (i !== at && i !== from) return null
        const leaving = i !== at
        return (
          <div key={`${i}-${i === 0 ? 0 : replays}`} className={`scene ${leaving ? 'is-leaving' : 'is-arriving'} ${i === 0 ? 'is-first' : ''}`} aria-hidden={leaving}>
            <div className="layer">
              <div className="words" style={{ top: `${top}%` }}>
                <Words scene={i} t={t} language={language} guestName={guestName} />
              </div>
            </div>
          </div>
        )
      })}
      {at === 0 ? (
        <button type="button" className="film-open" onClick={start}>
          <span className="film-hint">{t.cover.tap}</span>
        </button>
      ) : (
        <a href="#invite" className="film-next">
          {t.cover.scroll}
          <span aria-hidden="true" />
        </a>
      )}
    </section>
  )
}
