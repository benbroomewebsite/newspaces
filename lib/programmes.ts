import { type ProgrammeName, type Work, works } from './works'
import programmeContent from '../content/programmes.json'

// Per programme: `place`, the third line of its caption on the front page;
// `photograph`, the one photograph that stands for it there (any of its
// projects'); `focus`, the part of it to keep when it is cropped ("50% 12%" is
// near the top; the middle otherwise); and optionally `text` and `more`, its description, which
// otherwise comes from its single project.
// An entry with `upcoming` is an activity still to come, with no projects yet:
// the front page shows it last, with `name`, `when` and `place` over a placeholder.
type Copy = { place?: string; photograph?: string; focus?: string; text?: string; more?: string[]; upcoming?: boolean; name?: string; when?: string }
const copy: Record<string, Copy | undefined> = programmeContent

// The New Spaces programmes, in the order the front page shows them. A project
// joins one through its Programme field in the editor. Keep the names in step
// with scripts/build-works.mjs and keystatic.config.ts.
// `since` and `until` carry a programme's years beyond its projects here (Rooms of Neighbours began in 2025; Artist
// Grant: the 2026 winners are announced but not yet added).
const definitions: { name: ProgrammeName; id: string; since?: string; until?: string }[] = [
  { name: 'Artist Membership', id: 'artist-membership' },
  { name: 'Artist Grant', id: 'artist-grant', until: '2026' },
  { name: 'Rooms of Neighbours', id: 'rooms-of-neighbours', since: '2025' },
  { name: 'Performance By', id: 'performance-by' },
]

export type Programme = {
  name: ProgrammeName
  /** Names the programme in the address: /?filter=performance-by */
  id: string
  text: string
  more: string[]
  works: Work[]
  /** "2025", or "2021–2024". */
  years: string
  cover?: string
  /** A programme of a single project opens that project; one of several has its own page. */
  href: string
  /** Where it happens, for its caption on the front page. */
  place: string
  /** The photograph that stands for it on the front page. */
  photograph?: string
  focus?: string
}

export const coverOf = (work: Work) => work.featuredImage || work.images[0]?.src

const firstSentence = (text: string) => text.match(/^[^\n]+?[.!?](?=\s|$)/)?.[0] ?? ''

export const programmes: Programme[] = definitions.map(({ name, id, since, until }) => {
  const members = works.filter((work) => work.programme === name)
  const years = [...new Set([...members.map((work) => String(work.year)), ...(since ? [since] : []), ...(until ? [until] : [])])].sort()
  const single = members.length === 1 ? members[0] : undefined
  const description = single?.description.trim() ?? ''
  const lead = firstSentence(description)
  return {
    name,
    id,
    text: copy[id]?.text ?? lead,
    more: copy[id]?.more ?? description.slice(lead.length).split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean),
    works: members,
    years: years.length > 1 ? `${years[0]}–${years.at(-1)}` : String(years[0] ?? ''),
    // Works arrive newest first, so the cover comes from the latest project.
    cover: members.map(coverOf).find(Boolean),
    href: single ? `/work/${single.slug}` : `/programmes/${id}`,
    place: copy[id]?.place ?? single?.publication ?? '',
    photograph: copy[id]?.photograph ?? members.map(coverOf).find(Boolean),
    focus: copy[id]?.focus,
  }
}).filter((programme) => programme.works.length > 0)

export const programmeById = (id: string | null) => programmes.find((programme) => programme.id === id)

// One level up from a project: its programme's page, where its other projects
// are, or the front page for a programme of a single project (or none).
export function backFrom(work: Work) {
  const programme = programmes.find((entry) => entry.works.length > 1 && entry.name === work.programme)
  return programme ? { href: programme.href, label: programme.name } : { href: '/', label: 'activities' }
}

// A project without a text of its own, alone in its programme, shows the programme's.
export function descriptionOf(work: Work) {
  if (work.description.trim()) return work.description
  const programme = programmes.find((entry) => entry.works.length === 1 && entry.works[0].slug === work.slug)
  return programme ? [programme.text, ...programme.more].filter(Boolean).join('\n\n') : ''
}

export const upcoming = Object.entries(copy).flatMap(([id, entry]) =>
  entry?.upcoming && entry.name ? [{ id, name: entry.name, when: entry.when ?? '', place: entry.place ?? '' }] : [])
