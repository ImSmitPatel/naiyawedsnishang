import CoupleNames from './CoupleNames.jsx'
import { CardArt, Toran } from './Ornaments.jsx'

function Lines({ items }) {
  return items.map((line) => <p key={line}>{line}</p>)
}

/** `first`: straight after the cover, under the hanging toran. Otherwise it follows the blessings, which share its background. */
export default function PersonalizedInvitation({ t, language, guestName, first }) {
  const c = t.invitation
  const greeting = guestName ? c.greeting.replace('{name}', () => guestName) : c.greetingFallback
  return (
    <section id="invitation" aria-labelledby="invitation-title" className="section bg-mist pt-0!">
      {first && <Toran />}
      <div className={`wrap ${first ? 'pt-14 md:pt-20' : ''}`}>
        <article className="invite-card reveal">
          <div className="mb-8 flex items-end justify-center gap-10 text-peacock md:justify-between md:gap-4">
            <figure className="text-center">
              <CardArt name="ganesh" label={c.ganesh} className="mx-auto h-24 md:h-32" />
              <figcaption className="mt-2 text-base">॥ {c.invocations[0]} ॥</figcaption>
            </figure>
            <figure className="text-center">
              <CardArt name="umiya" label={c.umiya} className="mx-auto h-24 md:h-32" />
              <figcaption className="mt-2 text-base">॥ {c.invocations[1]} ॥</figcaption>
            </figure>
          </div>

          <h2 id="invitation-title" className="section-title">{c.heading}</h2>
          <p className="greeting">{greeting}</p>

          <div className="space-y-5">
            <p>{c.opening}</p>
            <div><Lines items={c.brideLineage} /></div>
            {language === 'gu' ? (
              // The Gujarati sentence runs through the names, so they stay in Gujarati here.
              <div className="invite-couple-gu">
                <p>{c.brideName}</p>
                <p className="invite-joins">{c.joins}</p>
                <p>{c.groomName}</p>
              </div>
            ) : (
              <CoupleNames as="div" className="invite-names" />
            )}
            <div><Lines items={c.groomLineage} /></div>
            <p className="mx-auto max-w-xl">{c.date}</p>
            <p className="mx-auto max-w-xl">{c.closing}</p>
          </div>

          <CardArt name="sprig" className="invite-sprig left-8" />
          <CardArt name="sprig" className="invite-sprig right-8 -scale-x-100" />
        </article>
      </div>
    </section>
  )
}
