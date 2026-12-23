'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

// A card without an address is a placeholder (an activity still to come).
export type Card = { key: string; href?: string; lines: string[]; src?: string; alt: string; focus?: string }

// How many photographs at the start of the row come into focus together.
const TOGETHER = 5
// The blur plays once, when the site first loads; not on
// coming back to the front page from a project.
let introduced = false

// The row: one column per card, sliding sideways (a mouse wheel slides it too,
// until it reaches either end). On the site's first load, the first
// photographs appear together, lightly blurred and quickly sharp, once all of
// them have loaded.
export function Activities({ cards }: { cards: Card[] }) {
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

  return <ul className="fp-row" ref={row} aria-label="Activities" data-intro={intro || undefined} data-ready={ready || undefined}>
    {cards.map((card, index) => {
      const inside = <>
        <span className="fp-caption">
          {card.lines.filter(Boolean).map((line, lineIndex) => <span key={lineIndex}>{line}</span>)}
        </span>
        <span className={card.src ? 'fp-photo' : 'fp-photo fp-placeholder'}>
          {card.src && <Image src={card.src} alt={card.alt} fill style={card.focus ? { objectPosition: card.focus } : undefined} sizes="(max-width: 700px) 64vw, (max-width: 1024px) 38vw, 25vw"
            loading={index < TOGETHER ? 'eager' : 'lazy'}
            // One that fails must not keep the others hidden.
            onError={() => { if (index < TOGETHER) setLoaded((count) => count + 1) }}
            onLoad={(event) => { event.currentTarget.dataset.loaded = ''; if (index < TOGETHER) setLoaded((count) => count + 1) }} />}
        </span>
      </>
      return <li key={card.key}>
        {card.href ? <Link className="fp-card" href={card.href}>{inside}</Link> : <div className="fp-card" aria-label={card.alt}>{inside}</div>}
      </li>
    })}
  </ul>
}
