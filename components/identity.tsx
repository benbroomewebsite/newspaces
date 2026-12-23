import { siteName } from '@/lib/site'
import { HomeLink } from '@/components/home-link'

// The site name on every page but the front one, set as it is there.
export function Identity() {
  return <header className="identity"><HomeLink>{siteName}</HomeLink></header>
}
