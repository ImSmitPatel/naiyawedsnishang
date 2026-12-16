import leafFold from '../art/leaf-fold.webp'
import leafRound from '../art/leaf-round.webp'
import leafWide from '../art/leaf-wide.webp'
import back from '../art/petal-back.webp'
import front from '../art/petal-front.webp'
import inner from '../art/petal-inner.webp'
import low from '../art/petal-low.webp'
import mid from '../art/petal-mid.webp'
import side from '../art/petal-side.webp'
import tall from '../art/petal-tall.webp'

const PETAL_ART = { back, front, inner, low, mid, side, tall }

// Leaves, in the units of their drawings: frame [x, y, w, h], where the stalk joins, and the rim's low
// points, where rain gathers and drips. (See scripts/lotus-art.mjs.)
const LEAF_ART = {
  fold: { src: leafFold, frame: [-290, -165, 580, 340], stalk: [147, 136], drips: [[-63, 122], [-228, 86], [246, -32]] },
  wide: { src: leafWide, frame: [-260, -110, 520, 270], stalk: [0, 146], drips: [[-139, 50], [-195, 30], [158, 46], [230, 17]] },
  round: { src: leafRound, frame: [-175, -185, 350, 370], stalk: [2, 40], drips: [[-36, 138], [47, 152]] },
}

// Petals from back to front: [drawing, angle when open, length]. Negative angles are mirrored.
const FLOWER_PETALS = {
  full: [
    ['back', -34, 1.1], ['back', 34, 1.1], ['back', -17, 1.17], ['back', 17, 1.15], ['back', 0, 1.2],
    ['inner', -27, 1.1], ['inner', 27, 1.08], ['inner', -9, 1.12], ['inner', 9, 1.1],
    ['tall', -52, 1.08], ['tall', 53, 1.06], ['inner', -20, 0.98], ['inner', 20, 0.96], ['inner', -2, 0.98],
    ['side', -71, 1.06], ['side', 72, 1.05], ['tall', -39, 0.97], ['tall', 41, 0.95],
    ['side', -91, 0.94], ['side', 92, 0.92], ['mid', -58, 1.06], ['mid', 58, 1.04],
    ['mid', -24, 0.98], ['mid', 25, 0.96], ['front', 0, 1], ['low', -112, 1], ['low', 112, 0.98],
  ],
  open: [
    ['back', -30, 1], ['back', 28, 1.02], ['back', -8, 1.1], ['back', 12, 1.05],
    ['tall', -50, 0.98], ['tall', 48, 1], ['tall', -19, 0.88], ['tall', 20, 0.86],
    ['side', -70, 0.97], ['side', 69, 0.96], ['side', -92, 0.82], ['side', 94, 0.8],
    ['mid', -36, 0.92], ['mid', 38, 0.9], ['front', 2, 0.94], ['low', -113, 0.9], ['low', 116, 0.9],
  ],
}

const load = (src) => {
  const image = new Image()
  image.src = src
  return image.decode().then(() => image)
}

let art
/** Downloads the drawings once, for every pond on the page. */
export const loadArt = () => {
  art ??= Promise.all(
    [PETAL_ART, Object.fromEntries(Object.entries(LEAF_ART).map(([k, v]) => [k, v.src]))].map(async (set) =>
      Object.fromEntries(await Promise.all(Object.entries(set).map(async ([k, src]) => [k, await load(src)])))),
  ).then(([petals, leaves]) => ({ petals, leaves }))
  return art
}

export const LEAVES = LEAF_ART
export const isLeaf = (kind) => kind in LEAF_ART

// A flower's own canvas, in drawing units: it spans 560 × 400, with the petals joined at 280, 285.
const WIDTH = 560
const HEIGHT = 400
export const FLOWER = { width: WIDTH, height: HEIGHT, x: 280, y: 285 }
const ease = (k) => k * k * (3 - 2 * k)
const within = (k) => Math.min(1, Math.max(0, k))

/** Draws a lotus `open` from 0 (bud) to 1 (wide open). The outer petals let go first. */
export function drawFlower(canvas, petals, kind, open) {
  const c = canvas.getContext('2d')
  const k = canvas.width / WIDTH
  c.setTransform(k, 0, 0, k, 0, 0)
  c.clearRect(0, 0, WIDTH, HEIGHT)
  for (const [name, angle, length] of FLOWER_PETALS[kind]) {
    const out = Math.abs(angle) / 116
    const p = ease(within(open * 1.55 - 0.55 * (1 - out)))
    const turn = (angle * (0.18 + 0.82 * p) * Math.PI) / 180
    const size = length * (0.84 + 0.16 * p)
    const mirror = angle < 0 ? -1 : 1
    c.save()
    c.translate(FLOWER.x + angle * 0.28 * p, FLOWER.y - Math.abs(angle) * 0.05 * p)
    c.rotate(turn)
    c.scale(mirror * size * (1.06 - 0.06 * p), size)
    c.drawImage(petals[name], -100, -245, 200, 260)
    c.restore()
  }
  // The heart, where the petals meet the stalk.
  c.beginPath()
  c.ellipse(FLOWER.x, FLOWER.y + 3, 22 + 9 * open, 12 + 4 * open, 0, 0, 6.3)
  c.fillStyle = '#cf86ae'
  c.strokeStyle = '#e8c565'
  c.lineWidth = 2.2
  c.fill()
  c.stroke()
}
