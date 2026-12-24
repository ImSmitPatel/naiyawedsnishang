/** Small seeded generator, so the pond looks the same on every visit. */
const seeded = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

/**
 * Scatters lily pads and lotuses over a pond of w × h pixels, leaving open water of
 * half-size clear.x × clear.y around the centre (an ellipse, or nearly a rectangle if clear.square).
 * clear.foot, if given, also keeps a strip of half-width x and height y open at the bottom centre.
 * Returns pads (some carrying a flower) and loose flowers: { x, y, r, turn, kind, flower? }.
 */
export function layoutPond(w, h, clear) {
  const random = seeded(11)
  const between = (a, b) => a + (b - a) * random()
  const unit = Math.sqrt(w * h)
  const items = []
  const fits = (x, y, r, gap) => {
    const { foot } = clear
    if (foot && Math.abs(x - w / 2) < foot.x + r * 1.1 && y > h - foot.y - r * 1.1) return false
    const dx = (x - w / 2) / (clear.x + r)
    const dy = (y - h / 2) / (clear.y + r)
    const power = clear.square ? 5 : 2
    return Math.abs(dx) ** power + Math.abs(dy) ** power > 1 && items.every((o) => Math.hypot(o.x - x, o.y - y) > (o.r + r) * gap)
  }
  const scatter = (tries, max, min, gap, make) => {
    for (let i = 0; i < tries; i++) {
      // Large ones first, smaller ones fill the gaps.
      const r = unit * (max + (min - max) * (i / tries)) * between(0.9, 1.1)
      const x = between(-0.05, 1.05) * w
      const y = between(-0.05, 1.05) * h
      if (fits(x, y, r, gap)) items.push({ x, y, r, turn: between(0, 360), ...make(r) })
    }
  }
  const flower = (r) => {
    const angle = between(0, Math.PI * 2)
    return { kind: random() < 0.68 ? 'pink' : 'ivory', size: between(0.62, 0.8), dx: Math.cos(angle) * r * 0.34, dy: Math.sin(angle) * r * 0.34 }
  }
  scatter(420, 0.125, 0.05, 0.93, (r) => ({ kind: `pad${1 + Math.floor(random() * 3)}`, flower: random() < 0.5 ? flower(r) : null }))
  scatter(160, 0.07, 0.04, 0.8, () => ({ kind: random() < 0.6 ? 'pink' : 'ivory' }))
  return items
}
