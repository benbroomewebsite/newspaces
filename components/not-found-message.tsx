import Link from 'next/link'
import { Identity } from '@/components/identity'

// Shown for an address that is not a page, and for a project that is gone.
export function NotFoundMessage() {
  return <main className="not-found">
    <Identity tagline={false} />
    <h1>Page not found</h1>
    <Link href="/" className="index-return">← Back to index</Link>
  </main>
}
