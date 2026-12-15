import { CardArt } from './Ornaments.jsx'

// Line drawings on a 64 × 64 grid. `pathLength` lets every stroke draw itself in at the same pace;
// the class names give each picture one small movement of its own (see "Ceremony pictures" in index.css).
const Line = (props) => <path pathLength="1" className="ink" {...props} />
const Fill = ({ className = '', ...props }) => <path className={`tint ${className}`} {...props} />

function Mandap() {
  return (
    <>
      <Fill d="M7 24Q32 2 57 24Z" />
      <Line d="M7 24Q32 2 57 24ZM32 13V7M12 24V56M52 24V56M6 56H58" />
      <g className="art-sway"><Line d="M12 24q4 9 8 0q4 9 8 0q4 9 8 0q4 9 8 0q4 9 8 0" /></g>
      <Line d="M24 56h16l-3-6H27Z" />
      <path className="art-flame" d="M32 49c-7-5-4-11 0-16 4 5 7 11 0 16Z" />
    </>
  )
}

function FerrisWheel() {
  const cabins = [0, 60, 120, 180, 240, 300]
  return (
    <>
      <Line d="M32 28 20 58M32 28 44 58M15 58H49" />
      <g className="art-wheel">
        <Line d="M32 9a19 19 0 1 0 .01 0ZM32 9V47M15.5 18.5 48.5 37.5M48.5 18.5 15.5 37.5" />
        {cabins.map((a) => <circle key={a} className="art-cabin" cx={32 + 19 * Math.sin((a * Math.PI) / 180)} cy={28 - 19 * Math.cos((a * Math.PI) / 180)} r="4" />)}
      </g>
      <circle className="art-dot" cx="32" cy="28" r="2.6" />
    </>
  )
}

/** Kalash with coconut and mango leaves, carried in with the mameru. */
function Kalash() {
  return (
    <g className="art-carry">
      <Fill d="M19 34C9 42 12 55 24 58H40C52 55 55 42 45 34Z" />
      <Line d="M19 34C9 42 12 55 24 58H40C52 55 55 42 45 34ZM17 30H47L45 34H19ZM13 46Q32 53 51 46" />
      <Line d="M32 30C24 30 15 26 12 18 21 17 29 22 32 30ZM32 30C40 30 49 26 52 18 43 17 35 22 32 30Z" />
      <Line d="M25 20C25 12 29 8 32 4 35 8 39 12 39 20" />
      <circle className="art-dot" cx="32" cy="43" r="2.4" />
    </g>
  )
}

function Gift() {
  return (
    <>
      <Fill d="M12 31H52V57H12Z" />
      <Line d="M12 31H52V57H12ZM32 31V57" />
      <g className="art-lid">
        <Line d="M9 22H55V31H9ZM32 22C22 22 17 17 20 12 24 7 31 13 32 22ZM32 22C42 22 47 17 44 12 40 7 33 13 32 22Z" />
      </g>
    </>
  )
}

function Dhol() {
  return (
    <>
      <Fill d="M16 24Q32 16 48 24V48Q32 56 16 48Z" />
      <Line d="M16 24Q32 16 48 24V48Q32 56 16 48ZM16 24C10 28 10 44 16 48M48 24C54 28 54 44 48 48" />
      <Line d="M16 25 24 51 32 20 40 51 48 25" />
      <g className="art-stick"><Line d="M4 12 15 27" /><circle className="art-dot" cx="15" cy="27" r="2.2" /></g>
      <g className="art-stick art-stick-2"><Line d="M60 12 49 27" /><circle className="art-dot" cx="49" cy="27" r="2.2" /></g>
    </>
  )
}

function Feast() {
  return (
    <>
      <Fill d="M10 38H54C54 50 45 57 32 57S10 50 10 38Z" />
      <Line d="M10 38H54C54 50 45 57 32 57S10 50 10 38ZM6 38H58M22 60H42M16 38C18 29 25 27 32 27S46 29 48 38" />
      <g className="art-steam"><Line d="M22 22c-4-4 4-7 0-12" /><Line d="M32 20c-4-4 4-8 0-14" /><Line d="M42 22c-4-4 4-7 0-12" /></g>
    </>
  )
}

function Lantern() {
  return (
    <>
      <circle className="art-glow" cx="32" cy="36" r="25" />
      <g className="art-swing">
        <Fill d="M21 26H43L47 48H17Z" />
        <Line d="M32 4V12M22 20Q32 6 42 20ZM18 20H46L43 26H21ZM21 26 17 48H47L43 26M15 48H49L45 55H19ZM32 55V61" />
        <path className="art-flame" d="M32 46c-7-5-4-10 0-15 4 5 7 10 0 15Z" />
      </g>
    </>
  )
}

const PICTURES = {
  mandvaMuhurat: Mandap,
  carnival: FerrisWheel,
  mameraAagman: Kalash,
  niyaniDaanBhet: Gift,
  mameraUtsav: Dhol,
  bhojanSamarambh: Feast,
  fuleku: Lantern,
}

/** The small picture beside a ceremony. Ganesh Sthapana uses the Ganesh from the printed card. */
export default function CeremonyArt({ id }) {
  if (id === 'ganeshSthapana') return <CardArt name="ganesh" className="ceremony-ganesh" />
  const Picture = PICTURES[id]
  return Picture ? <svg viewBox="0 0 64 64" className="ceremony-art" aria-hidden="true"><Picture /></svg> : null
}
