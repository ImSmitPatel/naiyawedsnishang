import { useRef } from 'react'
import { IS_PDF } from '../utils/isPdf.js'
import { CardArt } from './Ornaments.jsx'
import PondScene from './PondScene.jsx'

const aroundText = (text) => ({ x: text.offsetWidth / 2 + 4, y: text.offsetHeight / 2 + 12, square: true })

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
        <p className="mt-1">{t.couple.bride} {t.couple.weds} {t.couple.groom}{IS_PDF ? ', ' : <br />}{t.footer.date}</p>
      </div>
    </footer>
  )
}
