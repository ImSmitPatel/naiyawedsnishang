import { useEffect, useRef } from 'react'
import { startPond } from './pond.js'

// Plants are measured in units that suit the screen: about 82 across a phone, 167 across a laptop.
const unit = () => {
  const { innerWidth: w, innerHeight: h } = window
  return w < h ? Math.min(w * 0.0122, h * 0.0058) : Math.min(w * 0.006, h * 0.0078)
}

/**
 * The lotus pond. The same `plants` stay throughout. `take` is 0 until the film starts and goes up by one
 * each time it plays; 'end' shows everything fully grown. A new `scene` only stirs the gold dust.
 */
export default function Pond({ plants, pads, take, scene, horizon, rain, dust, className }) {
  const canvas = useRef(null)
  const pond = useRef(null)

  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    pond.current = startPond(canvas.current, { plants, pads, horizon, rain, dust, still, unit })
    return () => pond.current.stop()
  }, [plants, pads, horizon, rain, dust])

  useEffect(() => {
    if (take === 'end') pond.current.finish()
    else if (take) pond.current.play()
  }, [take])

  useEffect(() => {
    if (scene) pond.current.stir()
  }, [scene])

  return <canvas ref={canvas} className={className} aria-hidden="true" />
}
