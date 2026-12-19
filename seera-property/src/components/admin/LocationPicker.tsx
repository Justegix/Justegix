'use client'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { Circle, MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet'
import { BALI_CENTER, CIRCLE_STYLE, RADIUS_M, TILE_ATTRIBUTION, TILE_URL } from '../mapStyle'

const icon = L.divIcon({ className: '', iconSize: [0, 0], html: '<span class="pin on">Titik asli</span>' })

function ClickToSet({ onChange }: { onChange: (lat: number, lng: number) => void }) {
  useMapEvents({ click: (e) => onChange(e.latlng.lat, e.latlng.lng) })
  return null
}

/** Owner-only: picks the REAL location. Visitors never see this point. */
export default function LocationPicker({
  lat, lng, onChange,
}: { lat: number | null; lng: number | null; onChange: (lat: number, lng: number) => void }) {
  const has = lat != null && lng != null
  return (
    <MapContainer center={has ? [lat, lng] : BALI_CENTER} zoom={has ? 17 : 10} style={{ width: '100%', height: '100%' }}>
      <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} subdomains="abcd" maxZoom={19} />
      <ClickToSet onChange={onChange} />
      {has && (
        <>
          <Circle center={[lat, lng]} radius={RADIUS_M} pathOptions={{ ...CIRCLE_STYLE, dashArray: '4 4', fillOpacity: 0.12 }} />
          <Marker
            position={[lat, lng]}
            icon={icon}
            draggable
            eventHandlers={{ dragend: (e) => { const p = (e.target as L.Marker).getLatLng(); onChange(p.lat, p.lng) } }}
          />
        </>
      )}
    </MapContainer>
  )
}
