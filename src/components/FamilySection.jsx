import { SectionHeading, Toran } from './Ornaments.jsx'

const SHLOK = ['वक्रतुंड महाकाय सूर्यकोटी समप्रभः।', 'निर्विघ्नं कुरूमे देव सर्वकार्येषु सर्वदा॥']

function Group({ data, className = '', children }) {
  return (
    <section className={`reveal ${className}`}>
      <h3 className="family-title">{data.title}</h3>
      {data.subtitle && <p className="text-base text-teal-dark">{data.subtitle}</p>}
      <div className="mt-4">{children}</div>
    </section>
  )
}

const Names = ({ names }) => <ul>{names.map((name) => <li key={name}>{name}</li>)}</ul>

/** Couples stay together on phones and sit side by side on wider screens, as on the card. */
const Pairs = ({ pairs }) => (
  <ul className="space-y-3 md:space-y-1">
    {pairs.map(([a, b]) => (
      <li key={a} className="grid md:grid-cols-2 md:gap-8">
        <span className="md:text-right">{a}</span>
        <span className="md:text-left">{b}</span>
      </li>
    ))}
  </ul>
)

const Columns = ({ groups }) => (
  <div className="grid gap-5 md:grid-cols-2 md:gap-8">
    {groups.map((names) => <Names key={names[0]} names={names} />)}
  </div>
)

/** The wider family, shown only in the PDF (the detailed version), on a page of its own near the end. */
export function ExtendedFamilySection({ t }) {
  const f = t.family
  return (
    <section id="family-more" aria-label={f.heading} className="section bg-mist">
      <div className="wrap">
        <div className="mx-auto max-w-4xl space-y-14 text-center">
          <Group data={f.mameru}>
            <Names names={f.mameru.lines} />
            <div className="mt-5"><Columns groups={f.mameru.groups} /></div>
          </Group>
          <Group data={f.niyani}>
            <Pairs pairs={f.niyani.pairs} />
            <p className="mt-3">{f.niyani.closing}</p>
          </Group>
          <Group data={f.affection}><Pairs pairs={f.affection.pairs} /></Group>
          <Group data={f.welcome}><Pairs pairs={f.welcome.pairs} /></Group>
        </div>
      </div>
    </section>
  )
}

/** `first`: straight after the cover, under the hanging toran. */
export default function FamilySection({ t, first }) {
  const f = t.family
  return (
    <section id="family" aria-labelledby="family-title" className={`section bg-mist ${first ? 'pt-0!' : ''}`}>
      {first && <Toran />}
      <div className={`wrap ${first ? 'pt-14 md:pt-20' : ''}`}>
        <SectionHeading id="family-title">{f.heading}</SectionHeading>
        <div className="mx-auto max-w-4xl space-y-14 text-center">
          <p lang="sa" className="reveal font-sanskrit text-xl leading-relaxed text-peacock md:text-2xl">
            {SHLOK[0]}<br />{SHLOK[1]}
          </p>
          <Group data={f.blessings}><Names names={f.blessings.names} /></Group>
          <Group data={f.hosts} className="family-hosts"><Columns groups={f.hosts.groups} /></Group>
        </div>
      </div>
    </section>
  )
}
