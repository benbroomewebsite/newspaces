import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { ProjectPage } from '@/components/project'
import { mediaHref } from '@/lib/media'
import { absoluteUrl, siteName } from '@/lib/site'
import { backFrom, descriptionOf } from '@/lib/programmes'
import { getWorkByAnySlug, works } from '@/lib/works'

const mediaUrl = (path: string) => {
  return absoluteUrl(mediaHref(path))
}

export function generateStaticParams() {
  return works.flatMap((work) => [{ slug: work.slug }, ...(work.legacySlug ? [{ slug: work.legacySlug }] : [])])
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const work = getWorkByAnySlug(slug)
  if (!work) return { title: 'Work not found' }
  // The opening of the project's own text, after its type, venue and date.
  const details = [work.type, work.publication, work.date].filter(Boolean).join(' · ')
  const opening = descriptionOf(work).replace(/\s+/g, ' ').trim()
  const description = opening ? `${details}. ${opening.length > 150 ? `${opening.slice(0, 150).replace(/\s+\S*$/, '')}…` : opening}` : details
  const url = `/work/${work.slug}`
  return {
    title: work.title, description, alternates: { canonical: url },
    openGraph: { type: 'article', title: work.title, description, url, siteName, images: work.images[0] ? [mediaUrl(work.images[0].src)] : ['/opengraph-image'] },
    twitter: { card: 'summary_large_image', title: work.title, description, images: work.images[0] ? [mediaUrl(work.images[0].src)] : ['/opengraph-image'] },
  }
}

export default async function WorkPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const work = getWorkByAnySlug(slug)
  if (!work) notFound()
  if (slug !== work.slug) permanentRedirect(`/work/${work.slug}`)
  const schema = {
    '@context': 'https://schema.org',
    '@type': work.category === 'Selected Writing' ? 'Article' : 'CreativeWork',
    name: work.title, url: absoluteUrl(`/work/${work.slug}`),
    creator: { '@type': 'Organization', name: 'New Spaces', url: absoluteUrl('/') },
    dateCreated: work.sortDate ?? (work.year ? String(work.year) : undefined),
    description: descriptionOf(work) || [work.type, work.publication, work.date].filter(Boolean).join(' · '),
    image: work.images.map((image) => mediaUrl(image.src)),
  }
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
    <ProjectPage work={{ ...work, description: descriptionOf(work) }} back={backFrom(work)} />
  </>
}
