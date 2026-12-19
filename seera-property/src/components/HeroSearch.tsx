'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import type { ListingType } from '@/lib/listing'
import { Icon } from './Icon'

const TABS: [ListingType, string][] = [['sewa', 'Sewa'], ['jual', 'Dijual'], ['tanah', 'Tanah']]
const PRICES: Record<ListingType, [string, string][]> = {
  sewa: [['0-40000000', '< Rp 40 jt / bln'], ['40000000-80000000', 'Rp 40–80 jt / bln'], ['80000000-999999999999', '> Rp 80 jt / bln']],
  jual: [['0-5000000000', '< Rp 5 M'], ['5000000000-10000000000', 'Rp 5–10 M'], ['10000000000-999999999999', '> Rp 10 M']],
  tanah: [['0-3000000000', '< Rp 3 M'], ['3000000000-999999999999', '> Rp 3 M']],
}

export function HeroSearch({ areas }: { areas: string[] }) {
  const router = useRouter()
  const [type, setType] = useState<ListingType>('sewa')
  return (
    <>
      <div className="tabs">
        {TABS.map(([t, label]) => (
          <button key={t} type="button" className={t === type ? 'on' : ''} onClick={() => setType(t)}>{label}</button>
        ))}
      </div>
      <form
        className="search"
        onSubmit={(e) => {
          e.preventDefault()
          const q = new URLSearchParams({ type })
          for (const [k, v] of new FormData(e.currentTarget)) if (v) q.set(k, String(v))
          router.push(`/listings?${q}`)
        }}
      >
        <label><span>Lokasi</span>
          <select name="area" defaultValue="">
            <option value="">Semua area</option>
            {areas.map((a) => <option key={a}>{a}</option>)}
          </select>
        </label>
        <label><span>Kamar Tidur</span>
          <select name="beds" defaultValue="" disabled={type === 'tanah'}>
            <option value="">Berapa saja</option>
            {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}+</option>)}
          </select>
        </label>
        <label><span>Harga</span>
          <select name="price" defaultValue="" key={type}>
            <option value="">Semua harga</option>
            {PRICES[type].map(([v, label]) => <option key={v} value={v}>{label}</option>)}
          </select>
        </label>
        <button className="btn btn-gold" type="submit"><Icon name="search" /> Cari</button>
      </form>
    </>
  )
}
