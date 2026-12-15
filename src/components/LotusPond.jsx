import { useLayoutEffect, useRef } from 'react'
import { CardArt } from './Ornaments.jsx'
import PondScene from './PondScene.jsx'

const aroundMonogram = (monogram) => ({ x: monogram.offsetWidth * 0.66, y: monogram.offsetWidth * 0.74 })

/**
 * The first scene: a lotus pond from above with the monogram in open water.
 * A tap ripples the water, the lotuses part, and the monogram glides to `target` in the peacock.
 */
export default function LotusPond({ label, leaving, target, onOpen }) {
  const scene = useRef(null)
  const monogram = useRef(null)

  // Glide the monogram exactly onto the one at the heart of the peacock.
  useLayoutEffect(() => {
    if (!leaving || !target.current) return
    const from = monogram.current.getBoundingClientRect()
    const to = target.current.getBoundingClientRect()
    const style = monogram.current.style
    style.setProperty('--to-x', `${to.x + to.width / 2 - from.x - from.width / 2}px`)
    style.setProperty('--to-y', `${to.y + to.height / 2 - from.y - from.height / 2}px`)
    style.setProperty('--to-scale', to.width / from.width)
  }, [leaving, target])

  const open = (event) => {
    // Keyboard "clicks" have no position: ripple from the centre.
    const pointed = event.detail > 0
    scene.current.ripple(pointed ? event.clientX : undefined, pointed ? event.clientY : undefined, true)
    onOpen()
  }

  return (
    <div className={`pond ${leaving ? 'is-leaving' : ''}`}>
      <PondScene ref={scene} clearing={monogram} getClear={aroundMonogram} />
      <div className="pond-centre" aria-hidden="true">
        <div ref={monogram} className="pond-monogram"><CardArt name="monogram" className="text-gold" /></div>
        <p className="pond-hint">{label}</p>
      </div>
      {!leaving && <button type="button" className="pond-open" aria-label={label} onClick={open} />}
    </div>
  )
}
