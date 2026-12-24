import { readFileSync } from 'node:fs'

const legacyRedirects = JSON.parse(readFileSync(new URL('./lib/legacy-redirects.json', import.meta.url), 'utf8'))

const mediaBase = (process.env.NEXT_PUBLIC_MEDIA_BASE_URL || '').replace(/\/$/, '')

/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      ...Object.entries(legacyRedirects).map(([source, destination]) => ({ source, destination, permanent: true })),
      // Earlier versions of the site, archived (git tag archive/front-pages-2026-11):
      // the About page and the text-first front page now live on the front page.
      { source: '/bio', destination: '/#about', permanent: true },
      { source: '/text', destination: '/', permanent: true },
    ]
  },
  // The site and the editor have separate root layouts (app/global-not-found.tsx).
  experimental: { globalNotFound: true },
  // The editor's GitHub sign-in runs on 127.0.0.1 during local setup.
  allowedDevOrigins: ['127.0.0.1'],
  // Photographs are resized and sent as WebP: the originals run to 11MB. Few
  // sizes and a long cache keep within Vercel's monthly allowance; a changed
  // photograph needs a new file name.
  images: {
    remotePatterns: mediaBase ? ['work', 'originals', 'uploads'].map((folder) => new URL(`${mediaBase}/${folder}/**`)) : [],
    deviceSizes: [640, 1080, 1920],
    imageSizes: [384],
    // 90 for the photographs that stand for an activity or project, 75 elsewhere.
    qualities: [75, 90],
    minimumCacheTTL: 60 * 60 * 24 * 31,
  },
  async headers() {
    return [{
      source: '/(.*)',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        // Other sites may link to these pages but not show them inside a frame.
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" },
      ],
    }]
  },
}

export default nextConfig
