import { LAYOUTS, NAIYA, NISHANG, WEDS } from '../assets/lettering.js'

function Lettering({ layout, className }) {
  const { viewBox, at } = LAYOUTS[layout]
  return (
    <svg viewBox={viewBox} className={className} aria-hidden="true">
      {[NAIYA, WEDS, NISHANG].map((d, i) => (
        <path key={i} d={d} transform={`translate(${at[i]})`} className={i === 1 ? 'names-weds' : undefined} />
      ))}
    </svg>
  )
}

/**
 * "Naiya weds Nishang" in the family's own lettering, the same in both languages.
 * Stacked by default; `wide` switches to a single line on landscape screens.
 */
export default function CoupleNames({ as: Tag, id, wide = false, className = '' }) {
  return (
    <Tag id={id} lang="en" className={`couple-names ${wide ? 'couple-names-wide' : ''} ${className}`}>
      <span className="sr-only">Naiya weds Nishang</span>
      <Lettering layout="stack" className="names-stack" />
      {wide && <Lettering layout="row" className="names-row" />}
    </Tag>
  )
}
