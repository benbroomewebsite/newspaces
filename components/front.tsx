import { aboutParagraphs, contact, trustees } from '@/lib/bio'
import { coverSizes } from '@/lib/cover-sizes'
import { mediaHref } from '@/lib/media'
import { programmes, upcoming } from '@/lib/programmes'
import { siteName, siteTagline } from '@/lib/site'
import { Contact } from '@/components/contact'
import { HomeLink } from '@/components/home-link'
import { Activities, type Card } from '@/components/activities'
import { ReturnPosition } from '@/components/return-position'
import './front.css'

// The New Spaces front page, laid out after the Menil Collection's exhibitions
// page: the name at the left and the sections from the third of four columns;
// and, resting on the foot of the first screen, a row of portrait photographs one column wide
// with a three-line caption above each, sliding sideways when there are more
// than fit (on a phone they run down the page). Below: about, trustees and, last, contact.
export function FrontPage() {
  const cards: Card[] = [...programmes.map((programme) => {
    const image = programme.works.flatMap((work) => work.images).find((entry) => entry.src === programme.photograph)
    return {
      key: programme.id, href: programme.href, lines: [programme.name, programme.years, programme.place],
      src: programme.photograph ? mediaHref(programme.photograph) : undefined, alt: image?.alt || programme.name, focus: programme.focus,
      sizes: coverSizes({ phone: 75, tablet: 38, desktop: 25 }, image),
    }
  }),
  // Activities still to come (Cartwright Gardens), last, over a placeholder.
  ...upcoming.map((entry) => ({ key: entry.id, lines: [entry.name, entry.when, entry.place], alt: `${entry.name}, ${entry.when}` }))]
  return <main className="fp">
    <ReturnPosition />
    <h1 className="sr-only">{siteName} — {siteTagline}</h1>
    <div className="fp-first">
      <SiteHeader current="activities" />
      <Activities cards={cards} />
    </div>
    <Information />
  </main>
}

// The name, then the sections from the third column. Activities is the front
// page itself; About and Trustees are further down it.
export function SiteHeader({ current }: { current?: 'activities' }) {
  return <header className="fp-head">
    <HomeLink className="fp-name">{siteName}</HomeLink>
    <nav className="fp-nav" aria-label="Sections">
      <HomeLink current={current === 'activities'}>Activities</HomeLink>
      <a href="/#about">About</a>
      <a href="/#trustees">Trustees</a>
      <Contact>Contact</Contact>
    </nav>
  </header>
}

// About (the mission large, what follows at the text size), the trustees,
// and contact at the very end.
function Information() {
  const [statement, ...rest] = aboutParagraphs
  const channels = [
    contact.email && { label: contact.email, href: `mailto:${contact.email}` },
    contact.instagram && { label: 'Instagram', href: contact.instagram },
  ].filter(Boolean) as { label: string; href: string }[]

  return <div className="fp-info">
    <section className="fp-section" id="about" aria-labelledby="about-title">
      <h2 className="fp-label" id="about-title">About</h2>
      {statement && <p className="fp-statement">{statement}</p>}
      {rest.length > 0 && <div className="fp-body">{rest.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>}
    </section>
    <section className="fp-section" id="trustees" aria-labelledby="trustees-title">
      <h2 className="fp-label" id="trustees-title">Trustees</h2>
      {trustees.length
        ? <ul className="fp-statement fp-names">{trustees.map((name) => <li key={name}>{name}</li>)}</ul>
        : <p className="fp-body">Trustee details to come.</p>}
    </section>
    <section className="fp-section fp-contact" id="contact" aria-labelledby="contact-title">
      <h2 className="fp-label" id="contact-title">Contact</h2>
      <div className="fp-body">
        {channels.map((channel) => <span key={channel.href}><a href={channel.href} {...(channel.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}>{channel.label}</a><br /></span>)}
        <Contact className="contact-write">Send a message</Contact>
      </div>
    </section>
  </div>
}
