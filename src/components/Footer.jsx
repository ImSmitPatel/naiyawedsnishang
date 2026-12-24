import { useRef } from 'react'
import { IS_PDF } from '../utils/isPdf.js'
import Credit from './Credit.jsx'
import { CardArt } from './Ornaments.jsx'
import PondScene from './PondScene.jsx'

// Open water around the words, and at the foot of the pond for the credit.
const aroundText = (text) => {
  const credit = text.nextElementSibling
  return {
    x: text.offsetWidth / 2 + 4,
    y: text.offsetHeight / 2 + 12,
    square: true,
    foot: { x: credit.offsetWidth / 2 + 8, y: credit.offsetHeight + 18 },
  }
}

export default function Footer({ t }) {
  const scene = useRef(null)
  const text = useRef(null)
  return (
    <footer
      className={`bg-peacock px-4 py-14 text-center text-white ${IS_PDF ? '' : 'pond-footer'}`}
      onPointerDown={(e) => scene.current?.ripple(e.clientX, e.clientY)}
    >
      {!IS_PDF && <PondScene ref={scene} clearing={text} getClear={aroundText} />}
      <div ref={text} className="footer-text">
        <CardArt name="monogram" label={t.couple.monogram} className="mx-auto h-28 text-gold" />
        <p className="mt-6 text-2xl text-gold">{t.footer.message}</p>
        <p className="mt-1">{t.couple.bride} {t.couple.weds} {t.couple.groom}<br />{t.footer.date}</p>
      </div>
      {!IS_PDF && <Credit />}
    </footer>
  )
}
