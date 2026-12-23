'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

// A card without an address is a placeholder (an activity still to come).
export type Card = { key: string; href?: string; lines: string[]; src?: string; alt: string }
export type Filter = { id: string; name: string; cards: Card[] }

// How many photographs at the start of the row come into focus together.
const TOGETHER = 5
// The blur plays once, when the site first loads; not for another filter, nor
// on coming back to the front page from a project.
let introduced = false

// The filter under the sections ("All activities", or one activity, whose
// projects then fill the row) and the sliding row of captioned photographs.
// The choice is kept in the address as ?filter=performance-by.
export function Activities({ all, filters }: { all: Card[]; filters: Filter[] }) {
  const [filter, setFilter] = useState<string | null>(null)
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('filter')
    if (filters.some((entry) => entry.id === requested)) setFilter(requested)
  }, [filters])
  // The site name and Activities clear the filter as well as the address.
  useEffect(() => {
    const reset = () => setFilter(null)
    window.addEventListener('ns-home', reset)
    return () => window.removeEventListener('ns-home', reset)
  }, [])

  const choose = (id: string | null) => {
    setFilter(id)
    const url = new URL(window.location.href)
    if (id) url.searchParams.set('filter', id)
    else url.searchParams.delete('filter')
    window.history.replaceState(null, '', url)
  }
  const chosen = filters.find((entry) => entry.id === filter)

  return <>
    <FilterMenu label={chosen?.name ?? 'All activities'} current={filter} filters={filters} onChoose={choose} />
    <Row key={filter ?? 'all'} cards={chosen?.cards ?? all} label={chosen?.name ?? 'Activities'} />
  </>
}

function FilterMenu({ label, current, filters, onChoose }: { label: string; current: string | null; filters: Filter[]; onChoose: (id: string | null) => void }) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !box.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  const options = [{ id: null, name: 'All activities' }, ...filters]
  return <div className="fp-filter" ref={box}>
    <button type="button" aria-expanded={open} aria-controls="fp-filter-list" onClick={() => setOpen(!open)}>
      {label}
      <svg className="fp-chevron" viewBox="0 0 12 7" aria-hidden="true"><path d="M.5.5 6 6 11.5.5" /></svg>
    </button>
    {open && <ul id="fp-filter-list">
      {options.map((option) => <li key={option.id ?? 'all'}>
        <button type="button" aria-current={option.id === current ? 'true' : undefined} onClick={() => { onChoose(option.id); setOpen(false) }}>{option.name}</button>
      </li>)}
    </ul>}
  </div>
}

// The row: one column per card, sliding sideways (a mouse wheel slides it too,
// until it reaches either end). On the site's first load, the first
// photographs appear together, lightly blurred and quickly sharp, once all of
// them have loaded.
function Row({ cards, label }: { cards: Card[]; label: string }) {
  const row = useRef<HTMLUListElement>(null)
  const intro = useRef(!introduced).current
  const [loaded, setLoaded] = useState(0)
  const first = Math.min(TOGETHER, cards.slice(0, TOGETHER).filter((card) => card.src).length)
  const ready = loaded >= first
  useEffect(() => {
    if (ready) introduced = true
  }, [ready])
  // Photographs already loaded (from the cache) before this ran are counted too.
  useEffect(() => {
    const images = [...(row.current?.querySelectorAll<HTMLImageElement>('.fp-photo img') ?? [])]
    let early = 0
    images.forEach((image, index) => {
      if (!image.complete || !image.naturalWidth || 'loaded' in image.dataset) return
      image.dataset.loaded = ''
      if (index < TOGETHER) early += 1
    })
    if (early) setLoaded((count) => count + early)
  }, [])

  useEffect(() => {
    const element = row.current
    if (!element) return
    const slide = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY) || element.scrollWidth <= element.clientWidth) return
      const atStart = element.scrollLeft <= 0 && event.deltaY < 0
      const atEnd = element.scrollLeft + element.clientWidth >= element.scrollWidth - 1 && event.deltaY > 0
      if (atStart || atEnd) return
      event.preventDefault()
      element.scrollLeft += event.deltaY
    }
    element.addEventListener('wheel', slide, { passive: false })
    return () => element.removeEventListener('wheel', slide)
  }, [])

  return <ul className="fp-row" ref={row} aria-label={label} data-intro={intro || undefined} data-ready={ready || undefined}>
    {cards.map((card, index) => {
      const inside = <>
        <span className="fp-caption">
          {card.lines.filter(Boolean).map((line, lineIndex) => <span key={lineIndex}>{line}</span>)}
        </span>
        <span className={card.src ? 'fp-photo' : 'fp-photo fp-placeholder'}>
          {card.src && <Image src={card.src} alt={card.alt} fill sizes="(max-width: 700px) 64vw, (max-width: 1024px) 38vw, 25vw"
            loading={index < TOGETHER ? 'eager' : 'lazy'}
            onLoad={(event) => { event.currentTarget.dataset.loaded = ''; if (index < TOGETHER) setLoaded((count) => count + 1) }} />}
        </span>
      </>
      return <li key={card.key}>
        {card.href ? <Link className="fp-card" href={card.href}>{inside}</Link> : <div className="fp-card" aria-label={card.alt}>{inside}</div>}
      </li>
    })}
  </ul>
}
