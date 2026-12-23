// Search engines and sharing metadata use the public domain, including on previews.
// Until one is set, Vercel's own production address stands in, so shared links
// show their image rather than pointing at localhost.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL
export const siteUrl = new URL(process.env.NEXT_PUBLIC_SITE_URL || (vercelHost ? `https://${vercelHost}` : 'http://localhost:3000'))
export const siteIndexable = process.env.NEXT_PUBLIC_SITE_INDEXABLE === 'true'
export const siteName = 'New Spaces'
export const siteTagline = 'Art in Underused Space'
export const siteDescription = 'Exhibitions, performances, talks and artist grants by New Spaces, presenting art in underused space.'
export const absoluteUrl = (path: string) => new URL(path, siteUrl).toString()
export const mediaBaseUrl = (process.env.NEXT_PUBLIC_MEDIA_BASE_URL || '').replace(/\/$/, '')

// The typeface for the whole site: 'haas' is Neue Haas Grotesk;
// 'msmincho' is Ben's; 'simon' is Daniel's monospaced slab; 'helvetica', 'shippori' and 'arial' are the earlier trials (see
// app/globals.css and components/font-trial.tsx).
export type SiteFont = 'haas' | 'simon' | 'helvetica' | 'msmincho' | 'shippori' | 'arial'
export const siteFont: SiteFont = 'haas'
