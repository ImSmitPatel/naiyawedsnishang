import { useEffect, useRef, useState } from 'react'
import { LooseFeather } from './Ornaments.jsx'

const EVERY_MS = [8000, 10500]
const WAG_MS = 2000

const between = (a, b) => a + (b - a) * Math.random()
const angleOf = (feather) => parseFloat(feather.style.getPropertyValue('--a'))

/** The tail swings from side to side while every feather rustles. */
function wag(fan, feathers) {
  fan.animate(
    { transform: [0, -5, 5, -4, 3, 0].map((a) => `rotate(${a}deg)`), transformOrigin: Array(6).fill('50% 78.1%') },
    { duration: WAG_MS, easing: 'ease-in-out' },
  )
  feathers.forEach((feather, i) => {
    const a = angleOf(feather)
    const shiver = (i % 2 ? 1 : -1) * 2.4
    feather.animate(
      { transform: [0, 1, -1, 1, -1, 1, -1, 0.6, -0.4, 0].map((k) => `rotate(${a + k * shiver}deg)`) },
      { duration: WAG_MS - 300, delay: 100 + Math.abs(a), easing: 'ease-in-out' },
    )
  })
}

/** Picks a few feathers of the tail and describes their fall, starting exactly where they sit. */
function shed(fan, feathers, round) {
  const cover = fan.closest('.hero, .wedding-card')
  const box = cover.getBoundingClientRect()
  const tail = fan.parentElement.getBoundingClientRect()
  const scale = tail.width / 1000
  const height = 270 * scale
  const pool = feathers.filter((f) => Number(f.dataset.reach) > 300)
  return Array.from({ length: 3 + Math.floor(Math.random() * 3) }, (_, i) => {
    const feather = pool.splice(Math.floor(Math.random() * pool.length), 1)[0]
    const a = angleOf(feather)
    const radians = (a * Math.PI) / 180
    const reach = Number(feather.dataset.reach) * scale
    const x = tail.x - box.x + tail.width / 2 + Math.sin(radians) * reach
    const y = tail.y - box.y + tail.width / 2 - Math.cos(radians) * reach
    const side = Math.sign(a) || 1
    const fall = box.height - y + height
    return {
      key: `${round}-${i}`,
      style: {
        height,
        left: x,
        top: y,
        '--a': `${a}deg`,
        '--turn': `${a + side * between(60, 170)}deg`,
        '--fling': `${side * between(12, 42)}px`,
        '--sway': `${between(28, 60) * (Math.random() < 0.5 ? -1 : 1)}px`,
        '--fall': `${fall}px`,
        '--d': `${between(0.35, 1.5).toFixed(2)}s`,
        '--time': `${Math.min(10, Math.max(5, (fall / 115) * between(0.9, 1.15))).toFixed(2)}s`,
      },
    }
  })
}

/**
 * Makes a peacock shake its tail and lose a few feathers: from time to time while it is in view,
 * and whenever it is tapped. `fan` is the ref of its PeacockFan; `firstMs` is the wait before the
 * first shake. Place it before the text, so the feathers fall behind.
 */
export default function TailWag({ fan, firstMs = 1500 }) {
  const [fallen, setFallen] = useState([])
  const round = useRef(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const tail = fan.current
    const peacock = tail.parentElement
    let timer
    let wait = firstMs
    let wagging = false

    const shake = () => {
      schedule(between(...EVERY_MS))
      if (wagging || document.hidden) return
      wagging = true
      setTimeout(() => (wagging = false), WAG_MS)
      const feathers = [...tail.querySelectorAll('.fan-feather')]
      wag(tail, feathers)
      const dropped = shed(tail, feathers, ++round.current)
      setFallen((now) => [...now, ...dropped])
    }
    const schedule = (ms) => {
      clearTimeout(timer)
      timer = setTimeout(shake, ms)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) schedule(wait)
        else clearTimeout(timer)
        if (entry.isIntersecting) wait = 1500
      },
      { threshold: 0.4 },
    )
    observer.observe(tail)
    peacock.addEventListener('click', shake)
    return () => {
      clearTimeout(timer)
      observer.disconnect()
      peacock.removeEventListener('click', shake)
    }
  }, [fan, firstMs])

  return (
    <div className="feathers" aria-hidden="true">
      {fallen.map(({ key, style }) => (
        <LooseFeather key={key} className="shed-feather" style={style} onAnimationEnd={() => setFallen((now) => now.filter((f) => f.key !== key))} />
      ))}
    </div>
  )
}
