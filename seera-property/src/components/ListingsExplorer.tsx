'use client'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import type { PublicListing } from '@/lib/listing'
import { ListingCard } from './ListingCard'
import { ListingsMap } from './Maps'

type Current = { type: string; area: string; beds: string; price: string; sort: string }

export function ListingsExplorer({ listings, areas, current }: { listings: PublicListing[]; areas: string[]; current: Current }) {
  const router = useRouter()
  const pathname = usePathname()
  const [hl, setHl] = useState<string>()

  function change(name: keyof Current, value: string) {
    const next = { ...current, [name]: value }
    const q = new URLSearchParams()
    for (const [k, v] of Object.entries(next)) if (v && !(k === 'sort' && v === 'new')) q.set(k, v)
    router.replace(`${pathname}?${q}`, { scroll: false })
  }

  const sel = (name: keyof Current, options: [string, string][], style?: React.CSSProperties) => (
    <select name={name} value={current[name]} onChange={(e) => change(name, e.target.value)} style={style}>
      {options.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
    </select>
  )

  return (
    <div className="list-layout">
      <div className="list-pane">
        <div className="filters">
          {sel('type', [['', 'Semua tipe'], ['sewa', 'Disewa'], ['jual', 'Dijual'], ['tanah', 'Tanah']])}
          {sel('area', [['', 'Semua area'], ...areas.map((a) => [a, a] as [string, string])])}
          {sel('beds', [['', 'Kamar tidur'], ['1', '1+ kamar'], ['2', '2+ kamar'], ['3', '3+ kamar'], ['4', '4+ kamar']])}
          {sel('price', [
            ['', 'Semua harga'], ['0-40000000', '< Rp 40 jt'], ['40000000-80000000', 'Rp 40–80 jt'],
            ['80000000-5000000000', 'Rp 80 jt – 5 M'], ['5000000000-999999999999', '> Rp 5 M'],
          ])}
          {sel('sort', [['new', 'Terbaru'], ['low', 'Harga terendah'], ['high', 'Harga tertinggi']], { marginLeft: 'auto' })}
        </div>
        <div className="count"><span><b>{listings.length}</b> listing ditemukan</span></div>
        <div className="grid">
          {listings.length ? (
            listings.map((l) => (
              <div key={l.id} onMouseEnter={() => setHl(l.code)} onMouseLeave={() => setHl(undefined)} style={{ display: 'contents' }}>
                <ListingCard listing={l} highlighted={hl === l.code} />
              </div>
            ))
          ) : (
            <div className="empty" style={{ gridColumn: '1/-1' }}>Belum ada listing yang cocok. Coba ubah filter.</div>
          )}
        </div>
      </div>
      <div className="map-pane">
        <ListingsMap listings={listings} highlightCode={hl} />
        <div className="map-note"><i /><span>Lingkaran = perkiraan area villa (radius ±50 m). Lokasi persis diberikan via WhatsApp.</span></div>
      </div>
    </div>
  )
}
