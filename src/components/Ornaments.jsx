import { useId } from 'react'
import ganesh from '../assets/decorations/ganesh.svg'
import sprig from '../assets/decorations/sprig.svg'
import umiya from '../assets/decorations/umiya.svg'
import monogram from '../assets/logo/monogram.svg'

// Artwork traced from the printed invitation. Drawn as a mask so it takes the current text colour.
const ART = {
  monogram: [monogram, '2148 / 1784'],
  ganesh: [ganesh, '516 / 726'],
  umiya: [umiya, '546 / 705'],
  sprig: [sprig, '501 / 1419'],
}

export function CardArt({ name, label, className = '' }) {
  const [src, aspectRatio] = ART[name]
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true }
  return <span {...a11y} className={`card-art ${className}`} style={{ '--art': `url("${src}")`, aspectRatio }} />
}

/** The "eye" of a peacock feather, centred on 0,0 and pointing up. */
function Eye() {
  return (
    <>
      <path d="M0 46C-34 20-36-22 0-46 36-22 34 20 0 46Z" fill="var(--eye-outer, #087F83)" stroke="#D9B76E" strokeWidth="1.6" />
      <path d="M0 30C-23 14-24-14 0-30 24-14 23 14 0 30Z" fill="#D9B76E" />
      <path d="M0 21C-17 10-17-11 0-21 17-11 17 10 0 21Z" fill="#087F83" />
      <path d="M0 13C-13 5-11-11-4-11-1-11 0-8 0-7 0-8 1-11 4-11 11-11 13 5 0 13Z" fill="#053F47" />
    </>
  )
}

export function FeatherEye({ className }) {
  return (
    <svg viewBox="-38 -48 76 96" className={className} aria-hidden="true">
      <Eye />
    </svg>
  )
}

const BARBS = Array.from({ length: 11 }, (_, i) => i)

function Feather({ length }) {
  const eyeY = -length + 46
  const start = 150
  const step = (length - 92 - start) / BARBS.length
  return (
    <>
      <path d={`M0-${start - 10}V${eyeY + 46}`} stroke="#D9B76E" strokeWidth="1.5" />
      {step > 5 &&
        BARBS.map((i) => {
          const y = -(start + i * step)
          const w = 9 + i * 1.5
          return <path key={i} d={`M0 ${y}q${-w * 0.7}-3 ${-w}-17M0 ${y}q${w * 0.7}-3 ${w}-17`} stroke="#D9B76E" strokeWidth=".9" opacity=".55" fill="none" />
        })}
      <g transform={`translate(0 ${eyeY})`}>
        <Eye />
      </g>
    </>
  )
}

// Three rows of feathers: the longest stand at the back.
const ROWS = [
  { length: 490, count: 13, spread: 102 },
  { length: 388, count: 12, spread: 94 },
  { length: 290, count: 11, spread: 100 },
]

/** A peacock's open train. The centre of the fan sits at 0,0. */
export function PeacockFan({ ref, className = '' }) {
  const id = useId()
  return (
    <svg ref={ref} viewBox="-500 -500 1000 640" className={`peacock-fan ${className}`} aria-hidden="true">
      <defs>
        {ROWS.map((row, r) => (
          <g key={r} id={`${id}-${r}`}>
            <Feather length={row.length} />
          </g>
        ))}
      </defs>
      {ROWS.map((row, r) =>
        Array.from({ length: row.count }, (_, i) => {
          const angle = -row.spread + (2 * row.spread * i) / (row.count - 1)
          return (
            <g key={`${r}-${i}`} className="fan-feather" data-reach={row.length - 46} style={{ '--a': `${angle}deg`, '--d': `${(2 - r) * 140}ms` }}>
              <use href={`#${id}-${r}`} />
            </g>
          )
        }),
      )}
    </svg>
  )
}

/** A single feather, eye at the top. */
export function LooseFeather(props) {
  return (
    <svg viewBox="-42 -392 84 270" {...props}>
      <Feather length={388} />
    </svg>
  )
}

// left: % across the cover, sway: sideways drift (vw), r: turn (deg), d: delay (s), time: fall (s), s: length (rem)
const FEATHERS = [
  { left: 16, sway: 9, r: 130, d: 1.1, time: 6.4, s: 6 },
  { left: 82, sway: -10, r: -140, d: 1.3, time: 6.8, s: 6.5 },
  { left: 48, sway: 12, r: 100, d: 1.7, time: 7.2, s: 5 },
  { left: 6, sway: 8, r: -90, d: 2.1, time: 6.6, s: 5 },
  { left: 66, sway: -8, r: 120, d: 2.3, time: 7, s: 5.5 },
  { left: 93, sway: -9, r: 95, d: 2.8, time: 6.5, s: 5 },
  { left: 32, sway: -10, r: -125, d: 3.1, time: 7.4, s: 5.5 },
  { left: 74, sway: 9, r: -85, d: 3.8, time: 7, s: 4.5 },
  { left: 22, sway: 11, r: 110, d: 4.2, time: 7.2, s: 5 },
  { left: 56, sway: -11, r: -110, d: 4.7, time: 7.4, s: 5 },
]

/** Loose feathers that float down once when the cover opens. */
export function FallingFeathers() {
  return (
    <div className="feathers" aria-hidden="true">
      {FEATHERS.map(({ left, sway, r, d, time, s }) => (
        <LooseFeather key={left} className="falling-feather" style={{ left: `${left}%`, height: `calc(${s}rem + 2vw)`, '--sway': `${sway}vw`, '--r': `${r}deg`, '--d': `${d}s`, '--time': `${time}s` }} />
      ))}
    </div>
  )
}

const RING = Array.from({ length: 20 }, (_, i) => -171 + i * 18)

/** A full circle of feathers around a disc, for the date medallions. `lit`: the share of feathers (0 to 1) shown bright, clockwise from the top. */
export function FeatherRing({ lit = 1 }) {
  return (
    <svg viewBox="-200 -200 400 400" aria-hidden="true">
      {RING.map((angle, i) => (
        <g key={angle} className={`ring-feather ${(i + RING.length / 2) % RING.length < Math.ceil(lit * RING.length) ? '' : 'is-spent'}`} style={{ '--a': `${angle}deg` }}>
          <path d="M0-118V-150" stroke="#B98F3C" strokeWidth="2" />
          <g transform="translate(0 -162) scale(.76)"><Eye /></g>
        </g>
      ))}
      <circle r="131" fill="#075B65" stroke="#D9B76E" strokeWidth="2.5" />
      <circle r="122" fill="none" stroke="#D9B76E" strokeOpacity=".5" />
    </svg>
  )
}

export function Divider({ className = '' }) {
  return (
    <div className={`divider ${className}`} aria-hidden="true">
      <i />
      <FeatherEye className="h-8 rotate-90" />
      <i />
    </div>
  )
}

/** Scalloped toran edge with gold beads, hanging from the section above. */
export function Toran() {
  const id = useId()
  return (
    <svg className="toran" aria-hidden="true">
      <defs>
        <pattern id={id} width="44" height="36" patternUnits="userSpaceOnUse">
          <path d="M0 0H44V4A22 22 0 0 1 0 4Z" fill="#075B65" />
          <path d="M0 3A22 22 0 0 0 44 3" fill="none" stroke="#D9B76E" strokeWidth="1.4" transform="translate(0 -3)" />
          <circle cx="22" cy="31" r="2.6" fill="#D9B76E" />
        </pattern>
      </defs>
      <rect width="100%" height="35" fill={`url(#${id})`} />
    </svg>
  )
}

export function SectionHeading({ id, children, intro }) {
  return (
    <header className="reveal mx-auto mb-10 max-w-2xl text-center md:mb-14">
      <h2 id={id} className="section-title">{children}</h2>
      <Divider className="mt-4" />
      {intro && <p className="mt-4">{intro}</p>}
    </header>
  )
}
