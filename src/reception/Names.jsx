import { useId } from 'react'
import { NAIYA, NISHANG } from '../assets/lettering.js'

/** "Naiya and Nishang", lettered and arranged as on the family's reception card. */
export default function Names() {
  const gold = useId()
  return (
    <svg viewBox="-40 -20 5020 3630" className="names" lang="en" aria-hidden="true">
      <defs>
        {/* Once per name, so both catch the light in the same way. */}
        <linearGradient id={gold} x2=".25" y2="1">
          <stop offset="0" stopColor="#B98A2F" /><stop offset=".3" stopColor="#F3DF86" /><stop offset=".55" stopColor="#CFA046" />
          <stop offset=".75" stopColor="#F6E9A2" /><stop offset="1" stopColor="#BD8E33" />
        </linearGradient>
      </defs>
      <path d={NAIYA} fill={`url(#${gold})`} />
      <text x="2430" y="1790" className="names-and">and</text>
      <path d={NISHANG} transform="translate(176 1880)" fill={`url(#${gold})`} />
    </svg>
  )
}
