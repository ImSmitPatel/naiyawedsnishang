import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import lotusIvory from '../assets/pond/lotus-ivory.svg'
import lotusPink from '../assets/pond/lotus-pink.svg'
import pad1 from '../assets/pond/pad-1.svg'
import pad2 from '../assets/pond/pad-2.svg'
import pad3 from '../assets/pond/pad-3.svg'
import { layoutPond } from '../utils/pondLayout.js'
import { startWater } from '../utils/pondWater.js'

const ART = { pad1, pad2, pad3, pink: lotusPink, ivory: lotusIvory }

/** One pad (with its flower) or loose flower. It bobs while waiting and floats aside when the pond opens. */
function Floating({ item, index, pond }) {
  const { x, y, r, turn, kind, flower } = item
  const dx = x - pond.width / 2
  const dy = y - pond.height / 2
  const reach = (Math.hypot(pond.width, pond.height) * 0.55) / Math.max(1, Math.hypot(dx, dy))
  const box = (radius, left, top) => ({ width: radius * 2, height: radius * 2, left: left - radius, top: top - radius })
  return (
    <div
      className="pond-item"
      style={{ ...box(r, x, y), '--away-x': `${dx * reach}px`, '--away-y': `${dy * reach}px`, '--spin': `${index % 2 ? 50 : -50}deg`, '--wait': `${(index % 5) * 60}ms` }}
    >
      <div className="pond-bob" style={{ animationDelay: `${-index * 1.37}s`, animationDuration: `${6 + (index % 4)}s` }}>
        <img src={ART[kind]} alt="" draggable="false" style={{ transform: `rotate(${turn}deg)` }} />
        {flower && (
          <img src={ART[flower.kind]} alt="" draggable="false" className="pond-flower" style={{ ...box(r * flower.size, r + flower.dx, r + flower.dy), transform: `rotate(${turn * 2}deg)` }} />
        )}
      </div>
    </div>
  )
}

/**
 * Sunlit water with floating lotuses, filling its positioned parent.
 * `clearing` is a ref to the content that needs open water around it; `getClear(element)` gives
 * that water's half-size. `ref` receives { ripple(clientX, clientY, parting) }; leave the position out for the centre.
 */
export default function PondScene({ ref, clearing, getClear }) {
  const root = useRef(null)
  const canvas = useRef(null)
  const water = useRef(null)
  const [pond, setPond] = useState(null)
  const [visible, setVisible] = useState(false)

  // Lay the plants out for this screen. Small height changes (a phone's address bar) are ignored.
  useLayoutEffect(() => {
    const measure = () => {
      const { offsetWidth: width, offsetHeight: height } = root.current
      setPond((now) => {
        if (now && now.width === width && Math.abs(now.height - height) < 120) return now
        const clear = getClear(clearing.current)
        return { width, height, clear, items: layoutPond(width, height, clear) }
      })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(root.current)
    return () => observer.disconnect()
  }, [clearing, getClear])

  // The water only runs while it can be seen.
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: '100px' })
    observer.observe(root.current)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (!pond || !visible) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    water.current = startWater(canvas.current, { ...pond, still })
    return () => water.current?.stop()
  }, [pond, visible])

  useImperativeHandle(ref, () => ({
    ripple(clientX, clientY, parting = false) {
      const box = root.current.getBoundingClientRect()
      water.current?.ripple((clientX ?? box.x + box.width / 2) - box.x, (clientY ?? box.y + box.height / 2) - box.y, parting)
    },
  }), [])

  return (
    <div ref={root} className={`pond-scene ${visible ? '' : 'is-paused'}`} aria-hidden="true">
      <canvas key={pond ? `${pond.width}x${pond.height}` : 'empty'} ref={canvas} />
      {pond?.items.map((item, i) => <Floating key={i} item={item} index={i} pond={pond} />)}
      <div className="pond-sun" />
    </div>
  )
}
