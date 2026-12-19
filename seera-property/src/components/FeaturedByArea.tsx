'use client'
import { useState } from 'react'
import type { PublicListing } from '@/lib/listing'
import { ListingCard } from './ListingCard'

export function FeaturedByArea({ byArea }: { byArea: Record<string, PublicListing[]> }) {
  const areas = Object.keys(byArea).filter((a) => byArea[a].length > 0)
  const [area, setArea] = useState(areas[0])
  if (!areas.length) return <div className="empty">Listing segera hadir.</div>
  return (
    <>
      <div className="chips" style={{ marginBottom: 24 }}>
        {areas.map((a) => (
          <button key={a} type="button" className={`chip${a === area ? ' on' : ''}`} onClick={() => setArea(a)}>{a}</button>
        ))}
      </div>
      <div className="grid">
        {byArea[area].map((l) => <ListingCard key={l.id} listing={l} />)}
      </div>
    </>
  )
}
