import { Volume2, VolumeX } from 'lucide-react'

export default function MusicButton({ t, playing, onToggle }) {
  const Icon = playing ? Volume2 : VolumeX
  const label = playing ? t.nav.musicOff : t.nav.musicOn
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      title={label}
      className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-gold/70 bg-peacock-deep/85 text-gold transition-colors hover:text-white"
    >
      <Icon size={20} aria-hidden="true" />
    </button>
  )
}
