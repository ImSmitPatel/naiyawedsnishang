import { useCallback, useEffect, useRef, useState } from 'react'
import { WEDDING_DAY } from '../data/wedding.js'
import { dateParts } from '../utils/dateUtils.js'
import { IS_PDF } from '../utils/isPdf.js'
import CoupleNames from './CoupleNames.jsx'
import LotusPond from './LotusPond.jsx'
import TailWag from './TailWag.jsx'
import { CardArt, FallingFeathers, FeatherEye, PeacockFan } from './Ornaments.jsx'

// How long the pond needs to clear once it is tapped.
const POND_LEAVES_MS = 2600

/** Two scenes: a lotus pond with the monogram, and, once tapped, the peacock with the names and date. */
export default function Hero({ t, language }) {
  // 'pond' -> 'opening' (both scenes on screen) -> 'open'
  const [scene, setScene] = useState(IS_PDF ? 'open' : 'pond')
  const text = useRef(null)
  const emblem = useRef(null)
  const fan = useRef(null)
  const { day, month, year, weekday } = dateParts(WEDDING_DAY.date, language, t)

  // The page is held still while the pond shows (index.css). Anyone already further down, for example
  // after a refresh, must not be stuck there: skip the pond.
  useEffect(() => {
    if (scene !== 'pond') return
    const onScroll = () => window.scrollY > 80 && setScene('open')
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [scene])

  useEffect(() => {
    if (scene !== 'opening') return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = setTimeout(() => setScene('open'), still ? 0 : POND_LEAVES_MS)
    return () => clearTimeout(timer)
  }, [scene])

  const openCover = useCallback(() => {
    setScene('opening')
    // The button disappears, so hand keyboard and screen-reader focus to the names.
    requestAnimationFrame(() => text.current?.focus({ preventScroll: true }))
  }, [])

  return (
    <section id="top" className={`hero ${scene === 'pond' ? 'is-closed' : 'is-open'}`}>
      <div className="hero-frame" aria-hidden="true" />
      <div className="hero-emblem">
        <PeacockFan ref={fan} className="hero-fan" />
        <div ref={emblem} className="hero-monogram text-gold"><CardArt name="monogram" label={t.couple.monogram} /></div>
      </div>
      {/* Before the names, so feathers fall behind them. */}
      {scene !== 'pond' && <FallingFeathers />}
      {scene === 'open' && <TailWag fan={fan} firstMs={4500} />}
      <div ref={text} tabIndex={-1} className="hero-text">
        <CoupleNames as="h1" wide className="hero-names" />
        <p className="hero-date">
          {weekday}, {day} {month} {year}
        </p>
        <a href="#invitation" className="scroll-cue">
          {t.hero.scroll}
          <span className="scroll-line" aria-hidden="true"><FeatherEye /></span>
        </a>
      </div>
      {scene !== 'open' && <LotusPond label={t.hero.tap} leaving={scene === 'opening'} target={emblem} onOpen={openCover} />}
    </section>
  )
}
