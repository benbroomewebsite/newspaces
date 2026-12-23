import { type ProgrammeName, type Work, works } from './works'
import programmeContent from '../content/programmes.json'

// Per programme: `place`, the third line of its caption on the front page;
// `photograph`, the one photograph that stands for it there (any of its
// projects'); and optionally `text` and `more`, its description, which
// otherwise comes from its single project.
// An entry with `upcoming` is an activity still to come, with no projects yet:
// the front page shows it last, with `name`, `when` and `place` over a placeholder.
type Copy = { place?: string; photograph?: string; text?: string; more?: string[]; upcoming?: boolean; name?: string; when?: string }
const copy: Record<string, Copy | undefined> = programmeContent

// The New Spaces programmes, in the order the front page shows them. A project
// joins one through its Programme field in the editor. Keep the names in step
// with scripts/build-works.mjs and keystatic.config.ts.
// `until` carries a programme's years past its last project here (Artist
// Grant: the 2026 winners are announced but not yet added).
const definitions: { name: ProgrammeName; id: string; until?: string }[] = [
  { name: 'Artist Membership', id: 'artist-membership' },
  { name: 'Artist Grant', id: 'artist-grant', until: '2026' },
  { name: 'Rooms of Neighbours', id: 'rooms-of-neighbours' },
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
}

export const coverOf = (work: Work) => work.featuredImage || work.images[0]?.src

const firstSentence = (text: string) => text.match(/^[^\n]+?[.!?](?=\s|$)/)?.[0] ?? ''

export const programmes: Programme[] = definitions.map(({ name, id, until }) => {
  const members = works.filter((work) => work.programme === name)
  const years = [...new Set([...members.map((work) => String(work.year)), ...(until ? [until] : [])])].sort()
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
  }
}).filter((programme) => programme.works.length > 0)

export const programmeById = (id: string | null) => programmes.find((programme) => programme.id === id)

export const upcoming = Object.entries(copy).flatMap(([id, entry]) =>
  entry?.upcoming && entry.name ? [{ id, name: entry.name, when: entry.when ?? '', place: entry.place ?? '' }] : [])
