'use client'
import 'leaflet/dist/leaflet.css'
import { Circle, MapContainer, TileLayer } from 'react-leaflet'
import { CIRCLE_STYLE, RADIUS_M, TILE_ATTRIBUTION, TILE_URL } from './mapStyle'

/** Approximate-area map for one listing. Max zoom 17 so the circle can't be inspected house by house. */
export default function AreaMap({ lat, lng }: { lat: number; lng: number }) {
  return (
    <MapContainer center={[lat, lng]} zoom={17} maxZoom={17} scrollWheelZoom={false} style={{ width: '100%', height: '100%' }}>
      <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} subdomains="abcd" maxZoom={17} />
      <Circle center={[lat, lng]} radius={RADIUS_M} pathOptions={CIRCLE_STYLE} />
    </MapContainer>
  )
}
