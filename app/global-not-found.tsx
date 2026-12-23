import type { Metadata } from 'next'
import { NotFoundMessage } from '@/components/not-found-message'
import { siteFont, siteName } from '@/lib/site'
import './globals.css'

export const metadata: Metadata = { title: `Page not found — ${siteName}`, robots: { index: false, follow: false }, icons: { icon: '/icon.svg' } }

// Addresses that match no route. The site and the editor have separate root
// layouts, so this page brings its own.
export default function GlobalNotFound() {
  return <html lang="en" data-font={siteFont}>
    <body className="antialiased"><NotFoundMessage /></body>
  </html>
}
