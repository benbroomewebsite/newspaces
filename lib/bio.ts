import siteData from './generated/site.json'

// Keystatic omits empty optional fields when it saves. Do not infer the editor
// schema from the fields present in one particular version of the JSON file.
type SiteContent = {
  bio: string
  trustees?: string
  email: string
  instagram: string
}

const site: SiteContent = siteData

// Edited at /keystatic under Bio and contact: About, Trustees and Contact on the front page.
export const aboutParagraphs = site.bio.split(/\n\n+/).map((paragraph) => paragraph.trim()).filter(Boolean)
export const trustees = (site.trustees ?? '').split('\n').map((name) => name.trim()).filter(Boolean)
export const contact = { email: site.email, instagram: site.instagram }
