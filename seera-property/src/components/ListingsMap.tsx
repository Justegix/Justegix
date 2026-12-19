'use client'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { useEffect } from 'react'
import { Circle, MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet'
import { formatShort } from '@/lib/format'
import { mainPrice, type PublicListing } from '@/lib/listing'
import { BALI_CENTER, CIRCLE_STYLE, RADIUS_M, TILE_ATTRIBUTION, TILE_URL } from './mapStyle'

function FitBounds({ listings }: { listings: PublicListing[] }) {
  const map = useMap()
  const key = listings.map((l) => l.code).join(',')
  useEffect(() => {
    if (!listings.length) return
    map.fitBounds(L.latLngBounds(listings.map((l) => [l.lat, l.lng] as [number, number])).pad(0.25), { maxZoom: 15 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, map])
  return null
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

export default function ListingsMap({ listings, highlightCode }: { listings: PublicListing[]; highlightCode?: string }) {
  return (
    <MapContainer center={BALI_CENTER} zoom={10} style={{ width: '100%', height: '100%' }}>
      <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} subdomains="abcd" maxZoom={19} />
      <FitBounds listings={listings} />
      {listings.map((l) => (
        <Circle key={`c-${l.code}`} center={[l.lat, l.lng]} radius={RADIUS_M} pathOptions={CIRCLE_STYLE} />
      ))}
      {listings.map((l) => (
        <Marker
          key={`m-${l.code}`}
          position={[l.lat, l.lng]}
          icon={L.divIcon({
            className: '',
            iconSize: [0, 0],
            html: `<span class="pin${l.code === highlightCode ? ' on' : ''}">Rp ${esc(formatShort(mainPrice(l).value))}</span>`,
          })}
        >
          <Popup offset={[0, -8]}>
            <div className="pop">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {l.photos[0] && <img src={l.photos[0]} alt="" />}
              <b>{l.title}</b>
              <span>{l.village}</span>
              <a href={`/listings/${l.code}`}>Lihat detail →</a>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}
