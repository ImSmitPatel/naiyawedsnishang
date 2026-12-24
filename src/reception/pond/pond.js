// The lotus pond, drawn on one canvas: water with wavering reflections, plants standing in it on their
// stalks, rain, drops that swell on the leaves and fall onto the flowers, and lotuses that slowly open.
import { drawFlower, FLOWER, isLeaf, LEAVES, loadArt } from './plants.js'

const TAU = Math.PI * 2
const GRAVITY = 900 // px/s²
const REWIND = 1.6 // seconds for the plants to fold up and sink before the film plays again
const ease = (k) => k * k * (3 - 2 * k)
const within = (k) => Math.min(1, Math.max(0, k))
const between = (a, b) => a + (b - a) * Math.random()

// Leaves lying on the water: x across the width, d how near (0 to 1), w their width in units.
const PADS = [
  { x: 0.1, d: 0.3, w: 17 }, { x: 0.82, d: 0.16, w: 13 }, { x: 0.6, d: 0.62, w: 21 }, { x: 0.3, d: 0.85, w: 25 }, { x: 0.97, d: 0.7, w: 24 },
]

/**
 * options:
 *   horizon  top of the water, as a share of the height
 *   rain     0 to 1
 *   dust     number of gold specks
 *   still    draw one motionless picture (for people who prefer reduced motion)
 *   plants   see below
 * Returns { play(), finish(), stir(), stop() }: the plants wait as they are at second 0 until play();
 * finish() shows them fully grown; stir() makes the dust stream past.
 *
 * A plant is { art, w, x | r, y, depth, lean, turn, flip, rise, bloom }:
 *   w      width, in units of `unit` px
 *   x | r  where it stands in the water, in units from the left | right edge
 *   y      how high its head is, as a share of the height (0 is the top)
 *   lean   how far the head stands to the side of the foot, in units
 *   depth  how near the foot is: 0 at the far edge of the water, 1 at the bottom of the screen
 *   rise   [start, seconds]: grows out of the water, first the stalk, then a bud at its tip
 *   bloom  [from, to, start, seconds]: how far a lotus is open, 0 to 1
 * Times are in seconds after play().
 */
export function startPond(canvas, { horizon = 0.78, rain = 1, dust = 120, still = false, unit, plants: specs, pads = PADS }) {
  const c = canvas.getContext('2d')
  const mirror = document.createElement('canvas')
  const m = mirror.getContext('2d')
  let art
  let width = 0
  let height = 0
  let dpr = 1
  let u = 4
  let top = 0 // y of the far edge of the water
  let frame
  let last = performance.now()
  let clock = 0
  let startedAt = null
  let rewind = null // { from, at } while folding up for a replay
  let flewAt = -9
  let visible = true
  let stopped = false
  let detail = 1 // lowered on devices that cannot keep up
  let slow = 0

  const rings = []
  const sparks = []
  const drops = []
  const grains = Array.from({ length: dust }, () => ({
    x: Math.random() - 0.5, y: Math.random() - 0.5, z: 0.15 + Math.random() * 0.85,
    size: 0.5 + Math.random() ** 3 * 1.5, beat: Math.random() * 6.3,
  }))
  const streaks = []
  const glints = Array.from({ length: 46 }, () => ({ x: Math.random(), d: Math.random() ** 0.8, w: between(0.4, 1), beat: between(0, 6.3), pace: between(0.5, 1.3) }))
  const waterY = (depth) => top + (height - top) * depth
  const ring = (x, y, size) => {
    if (rings.length < 70) rings.push({ x, y, size, at: clock })
  }
  const splash = (x, y, count, power) => {
    for (let i = 0; i < count; i++) sparks.push({ x, y, vx: between(-1, 1) * power * 0.55, vy: -between(0.5, 1) * power, r: between(0.6, 1.5), at: clock })
  }

  /* ---------- Plants ---------- */

  const plants = specs.map((spec) => ({
    ...spec, tilt: 0, spin: 0, phase: Math.random() * 6.3, pace: between(0.55, 0.85), drawn: -1, rippled: 0,
    canvas: isLeaf(spec.art) ? null : document.createElement('canvas'),
    beads: isLeaf(spec.art) ? LEAVES[spec.art].drips.map((at) => ({ at, next: between(0.5, 3) })) : [],
  })).sort((a, b) => a.depth - b.depth)

  /** Seconds into the film. */
  const film = () => {
    if (still) return Infinity
    if (rewind) return rewind.from * (1 - ease(within((clock - rewind.at) / REWIND)))
    return startedAt === null ? 0 : clock - startedAt
  }
  const progress = (start, seconds) => (film() === Infinity ? 1 : within((film() - start) / seconds))

  const openness = ({ bloom }) => (bloom ? bloom[0] + (bloom[1] - bloom[0]) * progress(bloom[2], bloom[3]) : 1)

  /** [height, bud]: how far the stalk has risen, and how big its head has become. The bud swells on its way up. */
  const growth = ({ rise }) => {
    if (!rise) return [1, 1]
    const k = progress(...rise)
    return [1 - (1 - k) ** 2.2, k && 0.1 + 0.9 * ease(within((k - 0.3) / 0.7))]
  }

  /** Where everything about a plant is right now, before the camera. */
  const pose = (plant) => {
    const foot = { x: plant.x !== undefined ? plant.x * u : width - plant.r * u, y: waterY(plant.depth) }
    const [risen, bud] = growth(plant)
    const breeze = still ? 0 : risen * Math.sin(clock * plant.pace + plant.phase)
    const head = { x: foot.x + (plant.lean ?? 0) * u * risen + breeze * u * 0.55, y: foot.y + (plant.y * height - foot.y) * risen }
    const k = (plant.w * u) / (isLeaf(plant.art) ? LEAVES[plant.art].frame[2] : 500) * bud
    return { foot, head, k, bud, turn: ((plant.turn ?? 0) * Math.PI) / 180 + breeze * 0.016 + plant.tilt }
  }

  /** A point of a leaf's drawing, on the screen. */
  const onLeaf = (plant, { head, k, turn }, [px, py]) => {
    const [sx, sy] = LEAVES[plant.art].stalk
    const x = (px - sx) * k * (plant.flip ? -1 : 1)
    const y = (py - sy) * k
    return { x: head.x + x * Math.cos(turn) - y * Math.sin(turn), y: head.y + x * Math.sin(turn) + y * Math.cos(turn) }
  }

  const drawStalk = (g, { foot, head }, thick, flower) => {
    const bend = (head.x - foot.x) * 0.15
    g.beginPath()
    g.moveTo(foot.x, foot.y)
    g.bezierCurveTo(foot.x + bend, foot.y + (head.y - foot.y) * 0.45, head.x - bend * 0.5, foot.y + (head.y - foot.y) * 0.75, head.x, head.y)
    g.lineCap = 'butt'
    for (const [style, size] of [['#dcb257', 1], ['#3f796c', 0.74], ['#7fb3a0', 0.24]]) {
      g.strokeStyle = style
      g.lineWidth = thick * size
      g.stroke()
    }
    if (flower) return
    g.beginPath()
    g.arc(head.x, head.y, thick * 0.6, 0, TAU)
    g.fillStyle = '#dcb257'
    g.fill()
  }

  const drawPlant = (g, plant) => {
    const at = pose(plant)
    const { head, k, bud, turn } = at
    if (!bud) return
    drawStalk(g, at, Math.max(3, plant.w * u * 0.026) * (0.55 + 0.45 * bud), plant.canvas)
    g.save()
    g.translate(head.x, head.y)
    g.rotate(turn)
    g.scale(k * (plant.flip ? -1 : 1), k)
    if (plant.canvas) {
      const open = openness(plant)
      const size = Math.min(1100, Math.round(((FLOWER.width * plant.w * u) / 500) * dpr))
      if (plant.canvas.width !== size) {
        plant.canvas.width = size
        plant.canvas.height = Math.round((size * FLOWER.height) / FLOWER.width)
        plant.drawn = -1
      }
      if (Math.abs(plant.drawn - open) > 0.0012 || (open === 1 && plant.drawn !== 1)) {
        drawFlower(plant.canvas, art.petals, plant.art, open)
        plant.drawn = open
      }
      g.drawImage(plant.canvas, -FLOWER.x, -FLOWER.y, FLOWER.width, FLOWER.height)
    } else {
      const { frame: [x, y, w, h], stalk } = LEAVES[plant.art]
      g.drawImage(art.leaves[plant.art], x - stalk[0], y - stalk[1], w, h)
    }
    g.restore()
  }

  const drawPlants = (g, reflected) => {
    for (const plant of plants) {
      g.save()
      if (reflected) {
        g.translate(0, waterY(plant.depth) * 2)
        g.scale(1, -1)
      }
      drawPlant(g, plant)
      g.restore()
    }
  }

  /* ---------- Water ---------- */

  const drawWater = () => {
    const deep = height - top
    const g = c.createLinearGradient(0, top - deep * 0.12, 0, height)
    g.addColorStop(0, 'rgb(22 146 150 / 0)')
    g.addColorStop(0.12, 'rgb(18 142 147 / .8)')
    g.addColorStop(0.4, 'rgb(6 90 99 / .96)')
    g.addColorStop(1, '#033a43')
    c.fillStyle = g
    c.fillRect(0, top - deep * 0.12, width, deep * 1.12 + 1)

    // Reflections, cut into strips that slide with the waves.
    const s = mirror.width / width
    m.setTransform(1, 0, 0, 1, 0, 0)
    m.clearRect(0, 0, mirror.width, mirror.height)
    m.setTransform(s, 0, 0, s, 0, -top * s)
    drawPlants(m, true)
    let y = 0
    while (y < deep) {
      const strip = detail < 1 ? 4 : 1 + (y / deep) * 2
      const sway = still ? 0 : Math.sin(y * 0.21 - clock * 1.9) * (0.8 + (y / deep) * 4) + Math.sin(y * 0.07 + clock * 1.1) * 1.6
      c.globalAlpha = 0.42 - 0.2 * (y / deep)
      c.drawImage(mirror, 0, y * s, mirror.width, Math.min(strip * s + 0.5, mirror.height - y * s), sway, top + y, width, strip + 0.5)
      y += strip
    }

    // Moonlit glints.
    for (const { x, d, w, beat, pace } of glints) {
      const y = waterY(d)
      const long = (6 + 46 * d) * w
      c.globalAlpha = (0.1 + 0.16 * d) * (0.5 + 0.5 * Math.sin(clock * pace + beat))
      c.fillStyle = beat > 4.6 ? '#f3d98a' : '#a9ded2'
      c.beginPath()
      c.ellipse(((x + clock * 0.004 * pace) % 1.1) * width - long / 2, y, long, 0.5 + d * 0.9, 0, 0, TAU)
      c.fill()
    }
    c.globalAlpha = 1

    for (const { x, d, w } of pads) {
      const size = w * u * 0.5
      const bob = still ? 0 : Math.sin(clock * 0.7 + x * 9) * 1.2
      c.save()
      c.translate(x * width, waterY(d) + bob)
      c.fillStyle = 'rgb(2 36 42 / .45)'
      c.beginPath()
      c.ellipse(0, size * 0.05, size, size * 0.3, 0, 0, TAU)
      c.fill()
      c.scale(1, 0.3)
      c.rotate(x * 7 + (still ? 0 : Math.sin(clock * 0.2 + x * 5) * 0.06))
      c.globalAlpha = 0.6 + 0.4 * d
      c.drawImage(art.leaves.round, -size, -size, size * 2, size * 2)
      c.restore()
    }
  }

  const drawRings = () => {
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i]
      const k = (clock - r.at) / 1.7
      if (k >= 1) {
        rings.splice(i, 1)
        continue
      }
      for (const lag of [0, 0.22]) {
        const p = k - lag
        if (p <= 0) continue
        c.globalAlpha = (1 - p / (1 - lag)) * 0.6
        c.strokeStyle = '#cfeee4'
        c.lineWidth = 1.1
        c.beginPath()
        c.ellipse(r.x, r.y, r.size * p ** 0.6, r.size * p ** 0.6 * 0.3, 0, 0, TAU)
        c.stroke()
      }
    }
    c.globalAlpha = 1
  }

  /* ---------- Rain, drops and dust ---------- */

  const fallRain = (seconds) => {
    const wanted = Math.round(rain * Math.min(120, (width * height) / 5200) * within(clock / 2.5))
    while (streaks.length < wanted) streaks.push({ y: 2, land: 1 })
    c.strokeStyle = '#c9e6df'
    c.lineCap = 'round'
    for (const s of streaks) {
      if (s.y >= s.land) {
        if (s.x !== undefined && s.x > 0 && s.x < width) {
          ring(s.x, s.y, 5 + 16 * s.depth)
          if (s.depth > 0.35) splash(s.x, s.y, 2, 55)
        }
        s.depth = Math.random()
        s.x = between(0, 1.06) * width
        s.y = -between(0, 1) * height
        s.land = waterY(s.depth)
        s.speed = (620 + 420 * s.depth) * between(0.9, 1.1)
      }
      s.y += s.speed * seconds
      s.x -= s.speed * seconds * 0.045
      const long = 13 + 17 * s.depth
      c.globalAlpha = 0.13 + 0.2 * s.depth
      c.lineWidth = 0.7 + 0.6 * s.depth
      c.beginPath()
      c.moveTo(s.x, Math.min(s.y, s.land))
      c.lineTo(s.x + long * 0.045, Math.min(s.y, s.land) - long)
      c.stroke()
    }
    c.globalAlpha = 1
  }

  const drawDrop = (x, y, r, stretch) => {
    c.beginPath()
    c.moveTo(x, y - r * (1.2 + stretch))
    c.bezierCurveTo(x + r * 0.35, y - r * 0.8, x + r, y - r * 0.35, x + r, y + r * 0.1)
    c.arc(x, y + r * 0.1, r, 0, Math.PI)
    c.bezierCurveTo(x - r, y - r * 0.35, x - r * 0.35, y - r * 0.8, x, y - r * (1.2 + stretch))
    c.fillStyle = 'rgb(206 240 232 / .82)'
    c.fill()
    c.beginPath()
    c.arc(x - r * 0.3, y - r * 0.05, r * 0.3, 0, TAU)
    c.fillStyle = '#fff'
    c.fill()
  }

  /** Rainwater gathers on the rims of the leaves, swells, and falls: onto a lotus if one is below. */
  const drip = (seconds) => {
    const flowers = plants.filter((p) => p.canvas && growth(p)[1] > 0.6)
    for (const plant of plants) {
      if (!plant.beads.length) continue
      const at = pose(plant)
      for (const bead of plant.beads) {
        bead.next -= seconds
        const size = within(1 - bead.next / 1.1)
        if (!size) continue
        const tip = onLeaf(plant, at, bead.at)
        const r = Math.min(4.6, 2.2 + plant.w * u * 0.008) * (0.35 + 0.65 * size)
        if (bead.next > 0) {
          drawDrop(tip.x, tip.y + r * size, r, size * 0.5)
          continue
        }
        bead.next = between(1.6, 4.2)
        plant.spin -= (plant.flip ? -1 : 1) * Math.sign(bead.at[0]) * 0.1
        // The highest lotus under the drop. A bud is narrower than an open flower.
        const below = flowers
          .map((flower) => ({ flower, head: pose(flower).head, w: flower.w * u, open: openness(flower) }))
          .filter(({ head, w, open }) => Math.abs(head.x - tip.x) < w * (0.1 + 0.3 * open) && head.y - w * 0.3 > tip.y)
          .sort((a, b) => a.head.y - b.head.y)[0]
        const land = below
          ? below.head.y - below.w * (0.36 - (0.5 * Math.abs(below.head.x - tip.x)) / below.w) * (0.75 + 0.25 * below.open)
          : waterY(Math.min(1, plant.depth + 0.12))
        drops.push({ x: tip.x, y: tip.y, v: 0, r, land: Math.max(land, tip.y + 4), flower: below?.flower })
      }
    }
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i]
      d.v += GRAVITY * seconds
      d.y += d.v * seconds
      if (d.y < d.land) {
        drawDrop(d.x, d.y, d.r, Math.min(1.6, d.v / 380))
        continue
      }
      drops.splice(i, 1)
      splash(d.x, d.land, d.flower ? 9 : 6, d.flower ? 135 : 100)
      if (d.flower) d.flower.spin += Math.sign(d.x - pose(d.flower).head.x || 1) * 0.16
      else ring(d.x, d.land, 46)
    }
  }

  const drawSparks = (seconds) => {
    c.fillStyle = '#e4f6f0'
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]
      const age = clock - s.at
      if (age > 0.5) {
        sparks.splice(i, 1)
        continue
      }
      s.vy += GRAVITY * 0.7 * seconds
      s.x += s.vx * seconds
      s.y += s.vy * seconds
      c.globalAlpha = 0.9 * (1 - age / 0.5)
      c.beginPath()
      c.arc(s.x, s.y, s.r, 0, TAU)
      c.fill()
    }
    c.globalAlpha = 1
  }

  const drawDust = (seconds) => {
    const flying = within((clock - flewAt) / 1.9)
    const speed = 0.012 + 0.75 * Math.sin(Math.PI * flying) ** 2
    const reach = Math.max(width, height) * 0.5
    c.fillStyle = '#e6bf62'
    for (const g of grains) {
      g.z -= speed * seconds
      g.y -= 0.006 * seconds
      if (g.z < 0.08) Object.assign(g, { x: Math.random() - 0.5, y: Math.random() - 0.5, z: 1 })
      const r = Math.min(4, g.size / g.z ** 0.8)
      c.globalAlpha = Math.min(1, (1 - g.z) * 5) * (0.45 + 0.4 * Math.sin(clock * 1.1 + g.beat)) * (r > 3 ? 0.4 : 0.85)
      c.beginPath()
      c.arc(width / 2 + (g.x * reach) / g.z, height / 2 + (g.y * reach) / g.z, r, 0, TAU)
      c.fill()
    }
    c.globalAlpha = 1
  }

  /* ---------- The picture ---------- */

  const draw = (now) => {
    if (stopped || !art || !width) return
    const seconds = still ? 0 : Math.min(0.05, (now - last) / 1000)
    if (!still && detail > 0.5) {
      // About a second of slow frames: draw fewer pixels from now on.
      slow = Math.max(0, slow + (now - last > 27 && now - last < 400 ? 1 : -1))
      if (slow > 30) {
        slow = 0
        detail -= 0.25
        measure()
      }
    }
    last = now
    clock += seconds
    if (rewind && clock - rewind.at > REWIND) {
      rewind = null
      startedAt = clock
    }
    for (const plant of plants) {
      // A drop makes its leaf or flower nod.
      plant.spin += (-plant.tilt * 42 - plant.spin * 3.4) * seconds
      plant.tilt += plant.spin * seconds
      // The water stirs around a stalk while it grows.
      if (plant.rise && clock > plant.rippled) {
        const k = progress(...plant.rise)
        if (k > 0 && k < 1) {
          plant.rippled = clock + 0.75
          ring(pose(plant).foot.x, waterY(plant.depth), 20 + plant.w * 0.4)
        }
      }
    }

    c.setTransform(dpr, 0, 0, dpr, 0, 0)
    c.clearRect(0, 0, width, height)
    drawWater()
    drawRings()
    if (dust) drawDust(seconds)
    drawPlants(c, false)
    if (!still) {
      if (rain) fallRain(seconds)
      drip(seconds)
      drawSparks(seconds)
      if (visible) frame = requestAnimationFrame(draw)
    }
  }
  const restart = () => {
    cancelAnimationFrame(frame)
    last = performance.now()
    if (still) draw(last)
    else if (visible) frame = requestAnimationFrame(draw)
  }

  const measure = () => {
    width = canvas.clientWidth
    height = canvas.clientHeight
    if (!width || !height) return
    // Sharp on phones, but never more pixels than a phone can fill smoothly.
    dpr = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(2.4e6 / (width * height))) * detail
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    u = unit(width, height)
    top = height * horizon
    mirror.width = Math.round(width * Math.min(1, dpr * 0.6))
    mirror.height = Math.max(1, Math.round((height - top) * (mirror.width / width)))
  }
  const resize = new ResizeObserver(() => {
    measure()
    restart()
  })
  resize.observe(canvas)
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    restart()
  })
  seen.observe(canvas)
  loadArt().then((loaded) => {
    art = loaded
    restart()
  }, () => {}) // Without the drawings the words still stand on their own.

  return {
    play() {
      if (startedAt === null) startedAt = clock
      else rewind = { from: Math.min(film(), 60), at: clock }
    },
    finish() {
      startedAt = clock - 999
    },
    stir() {
      flewAt = clock
    },
    stop() {
      stopped = true
      cancelAnimationFrame(frame)
      resize.disconnect()
      seen.disconnect()
    },
  }
}
