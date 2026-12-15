import { useEffect, useRef, useState } from 'react'

/** [ref, seen]: `seen` turns true, once, when the element has scrolled well into view. */
export function useSeen(amount = 0.4) {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Also true for anything already scrolled past, so nothing stays hidden.
        if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return
        setSeen(true)
        observer.disconnect()
      },
      { threshold: amount, rootMargin: '0px 0px -8% 0px' },
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [amount])
  return [ref, seen]
}
