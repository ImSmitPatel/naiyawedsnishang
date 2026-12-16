import { useEffect, useState } from 'react'
import { WEDDING_DAY } from '../data/wedding.js'
import { localizeDigits, timeLeft } from '../utils/dateUtils.js'
import { useSeen } from '../utils/useSeen.js'
import { Divider, FeatherRing } from './Ornaments.jsx'

// The countdown runs to the wedding rite itself.
const RITE = WEDDING_DAY.events.find((event) => event.id === 'hastmelap')
const TARGET = Date.parse(`${WEDDING_DAY.date}T${RITE.time}+05:30`)

// How many of each unit make a full ring of feathers.
const UNITS = [
  { id: 'days', full: 100 },
  { id: 'hours', full: 24 },
  { id: 'minutes', full: 60 },
  { id: 'seconds', full: 60 },
]

/** The time left, updated as each second turns; null once the moment has come. */
function useTimeLeft() {
  const [left, setLeft] = useState(() => timeLeft(TARGET, Date.now()))
  useEffect(() => {
    let timer
    const tick = () => {
      const now = Date.now()
      const next = timeLeft(TARGET, now)
      setLeft(next)
      if (next) timer = setTimeout(tick, 1000 - ((((now - TARGET) % 1000) + 1000) % 1000) + 5)
    }
    tick()
    return () => clearTimeout(timer)
  }, [])
  return left
}

function Medallions({ left, t, language }) {
  const [ref, seen] = useSeen(0.3)
  return (
    <div className="countdown">
      <Divider />
      <h3 className="countdown-title">{t.countdown.heading}</h3>
      <div ref={ref} role="timer" className={`count-units ${seen ? 'is-seen' : ''}`}>
        {UNITS.map(({ id, full }) => (
          <div key={id} className="count-unit">
            <FeatherRing lit={left[id] / full} />
            <p>
              <span className="count-number">{localizeDigits(String(left[id]).padStart(2, '0'), language)}</span>
              <span className="count-label">{t.countdown[id][left[id] === 1 ? 0 : 1]}</span>
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

/** Feathered medallions at the foot of the wedding card, counting down. They disappear when the time comes. */
export default function Countdown({ t, language }) {
  const left = useTimeLeft()
  return left && <Medallions left={left} t={t} language={language} />
}
