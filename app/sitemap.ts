import type { MetadataRoute } from 'next'
import { absoluteUrl } from '@/lib/site'
import { programmes } from '@/lib/programmes'
import { works } from '@/lib/works'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absoluteUrl('/'), changeFrequency: 'monthly', priority: 1 },
    ...programmes.filter((programme) => programme.works.length > 1).map((programme) => ({ url: absoluteUrl(programme.href), changeFrequency: 'monthly' as const, priority: 0.8 })),
    ...works.map((work) => ({ url: absoluteUrl(`/work/${work.slug}`), changeFrequency: 'yearly' as const, priority: 0.7 })),
  ]
}
