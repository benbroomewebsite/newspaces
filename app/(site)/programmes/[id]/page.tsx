import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Identity } from '@/components/identity'
import { ReturnPosition } from '@/components/return-position'
import { coverSizes } from '@/lib/cover-sizes'
import { mediaHref } from '@/lib/media'
import { coverOf, programmeById, programmes } from '@/lib/programmes'
import { absoluteUrl, siteName } from '@/lib/site'
import '@/components/front.css'

// A programme of several projects (Artist Grant, Performance By), laid out as
// a project page is: its name and text on the left, and on the right its
// projects as on the front page, a three-line caption over an upright photograph.
const withPages = programmes.filter((programme) => programme.works.length > 1)

export const dynamicParams = false

export function generateStaticParams() {
  return withPages.map((programme) => ({ id: programme.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const programme = programmeById((await params).id)
  if (!programme) return { title: 'Programme not found' }
  const url = `/programmes/${programme.id}`
  const description = programme.text || undefined
  const images = [programme.photograph ? absoluteUrl(mediaHref(programme.photograph)) : '/opengraph-image']
  return {
    title: programme.name, description, alternates: { canonical: url },
    openGraph: { type: 'website', siteName, title: programme.name, description, url, images },
    twitter: { card: 'summary_large_image', title: programme.name, description, images },
  }
}

export default async function ProgrammePage({ params }: { params: Promise<{ id: string }> }) {
  const programme = programmeById((await params).id)
  if (!programme || programme.works.length < 2) notFound()

  return <main className="project-page project-page-text programme-page">
    <ReturnPosition />
    <aside className="project-navigation">
      <Identity />
      <nav aria-label="Site navigation"><Link href="/" className="index-return">← Back to activities</Link></nav>
      <div className="project project-info">
        <header>
          <h1>{programme.name}</h1>
          <p>{[programme.place, programme.years].filter(Boolean).join(' · ')}</p>
        </header>
        <div className="project-copy">
          {[programme.text, ...programme.more].filter(Boolean).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </div>
    </aside>
    <section className="project-content" aria-label={`${programme.name} projects`}>
      <ul className="pg-grid">
        {programme.works.map((work, index) => {
          const cover = coverOf(work)
          const image = work.images.find((entry) => entry.src === cover)
          return <li key={work.slug}>
            <Link className="fp-card" href={`/work/${work.slug}`}>
              <span className="fp-caption">
                {[work.indexTitle, work.date, work.publication].filter(Boolean).map((line, lineIndex) => <span key={lineIndex}>{line}</span>)}
              </span>
              <span className="fp-photo pg-photo">
                {cover && <Image src={mediaHref(cover)} alt={image?.alt || work.title} fill
                  sizes={coverSizes({ phone: 50, tablet: 50, desktop: 25 }, image)} quality={90} loading={index < 4 ? 'eager' : 'lazy'} />}
              </span>
            </Link>
          </li>
        })}
      </ul>
    </section>
  </main>
}
