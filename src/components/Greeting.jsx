import { useLayoutEffect, useRef } from 'react'

// Smallest comfortable text, in px. Below the first, the name moves to a line of its own to stay larger.
const MIN_TOGETHER = 20
const MIN_NAME = 12

/** "Dear Amit Patel," with the guest's name always on a single line: longer names get smaller text. */
export default function Greeting({ text, name }) {
  const line = useRef(null)
  const guest = useRef(null)
  const [before, after] = name ? text.split('{name}') : [text, '']

  useLayoutEffect(() => {
    if (!name) return
    const p = line.current
    const span = guest.current
    let width
    const fit = () => {
      width = p.clientWidth
      p.style.fontSize = ''
      p.style.whiteSpace = 'nowrap'
      const size = parseFloat(getComputedStyle(p).fontSize)
      // Measured sizes include any zoom the greeting is animated with; the font size must not.
      const zoom = p.getBoundingClientRect().width / p.offsetWidth || 1
      // A hair narrower than the line, so rounding never causes a wrap.
      const sizeFor = (textWidth) => Math.min(size, (size * (width - 2) * zoom) / textWidth)
      const range = document.createRange()
      range.selectNodeContents(p)
      const together = sizeFor(range.getBoundingClientRect().width)
      if (together >= MIN_TOGETHER) {
        p.style.fontSize = `${together}px`
        return
      }
      const alone = sizeFor(span.getBoundingClientRect().width)
      p.style.whiteSpace = 'normal'
      p.style.fontSize = `${Math.max(MIN_NAME, alone)}px`
      span.style.display = 'block'
      // Only a name too long to read on one line may still wrap.
      if (alone < MIN_NAME) span.style.whiteSpace = 'normal'
    }
    const refit = () => {
      span.style.display = ''
      span.style.whiteSpace = ''
      fit()
    }
    refit()
    let current = true
    document.fonts.ready.then(() => current && refit())
    const observer = new ResizeObserver(() => p.clientWidth !== width && refit())
    observer.observe(p)
    return () => {
      current = false
      observer.disconnect()
    }
  }, [text, name])

  return (
    <p ref={line} className="greeting">
      {before}
      {name && <span ref={guest} className="greeting-name">{name}{after}</span>}
    </p>
  )
}
