import { useEffect, useRef } from 'react'
import { CardArt } from '../components/Ornaments.jsx'
import { drawFlower, FLOWER, loadArt } from './pond/plants.js'

// In the lotus's own drawing units. The picture is FLOWER.width wide and a little taller than the flower,
// to leave room for the leaf it rests on.
const HEIGHT = 400
const SCALE = 2 // pixels per unit: sharp on every phone
const DISC = { x: 280, y: 180, r: 96 }

/**
 * Lord Ganesh in a lotus, as at the top of the reception card: the pond's own lotus, resting on one of its
 * leaves. The plain disc keeps the petals from showing through the figure.
 */
export default function LotusGanesh({ label }) {
  const canvas = useRef(null)

  useEffect(() => {
    let gone = false
    loadArt().then(({ petals, leaves }) => {
      if (gone) return
      const flower = document.createElement('canvas')
      flower.width = FLOWER.width * SCALE
      flower.height = FLOWER.height * SCALE
      drawFlower(flower, petals, 'full', 1)

      const c = canvas.current.getContext('2d')
      c.setTransform(SCALE, 0, 0, SCALE, 0, 0)
      c.clearRect(0, 0, FLOWER.width, HEIGHT)
      // The leaf lies flat, its notch turned to the back.
      c.save()
      c.translate(FLOWER.x, 316)
      c.scale(1, 0.32)
      c.rotate(2.6)
      c.drawImage(leaves.round, -276, -292, 552, 584)
      c.restore()
      c.fillStyle = 'rgb(2 36 42 / .5)'
      c.beginPath()
      c.ellipse(FLOWER.x, 312, 120, 24, 0, 0, 7)
      c.fill()
      c.drawImage(flower, 0, 14, FLOWER.width, FLOWER.height)
      c.beginPath()
      c.arc(DISC.x, DISC.y, DISC.r, 0, 7)
      c.fillStyle = '#043A43'
      c.fill()
      c.strokeStyle = '#F0D98A'
      c.lineWidth = 4
      c.stroke()
    })
    return () => { gone = true }
  }, [])

  return (
    <div className="lotus-ganesh">
      <canvas ref={canvas} width={FLOWER.width * SCALE} height={HEIGHT * SCALE} aria-hidden="true" />
      <CardArt name="ganesh" label={label} className="lotus-ganesh-figure" />
    </div>
  )
}
