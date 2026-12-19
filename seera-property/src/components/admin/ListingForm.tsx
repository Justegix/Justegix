'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { saveListing } from '@/app/admin/actions'
import type { ListingInput } from '@/lib/admin/schema'
import { AREAS, nextCode } from '@/lib/areas'
import { LocationPicker } from '../Maps'

export const EMPTY_LISTING: ListingInput = {
  code: '', type: 'sewa', status: 'draft', hideWhenClosed: false, title: '', area: '', village: '', description: '',
  beds: '', baths: '', landM2: '', buildingM2: '', priceMonthly: '', priceYearly: '', priceSale: '', tenure: '',
  amenities: [], featured: false, streetAddress: '', realLat: null, realLng: null,
}

export function ListingForm({ initial, id, existingCodes }: { initial: ListingInput; id?: string; existingCodes: string[] }) {
  const router = useRouter()
  const [v, setV] = useState<ListingInput>(initial)
  const [amenText, setAmenText] = useState(initial.amenities.join('\n'))
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)
  const set = <K extends keyof ListingInput>(k: K, val: ListingInput[K]) => { setSaved(false); setV((p) => ({ ...p, [k]: val })) }
  const str = (k: keyof ListingInput) => String(v[k] ?? '')

  function changeArea(area: string) {
    set('area', area)
    if (!id) set('code', nextCode(area, existingCodes))
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const amenities = amenText.split('\n').map((s) => s.trim()).filter(Boolean)
    const res = await saveListing({ ...v, amenities }, id)
    setBusy(false)
    if (!res.ok) return setError(res.error)
    setSaved(true)
    if (!id) router.replace(`/admin/listings/${res.id}`)
    else router.refresh()
  }

  const input = (k: keyof ListingInput, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, hint?: string) => (
    <label className="field">
      <span>{label}</span>
      <input value={str(k)} onChange={(e) => set(k, e.target.value as never)} {...props} />
      {hint && <small>{hint}</small>}
    </label>
  )

  return (
    <form className="admin-form" onSubmit={onSubmit}>
      <section>
        <h2>Info</h2>
        <div className="row3">
          <label className="field"><span>Tipe</span>
            <select value={v.type} onChange={(e) => set('type', e.target.value as ListingInput['type'])}>
              <option value="sewa">Disewa</option><option value="jual">Dijual</option><option value="tanah">Tanah</option>
            </select>
          </label>
          <label className="field"><span>Area</span>
            <select value={v.area} onChange={(e) => changeArea(e.target.value)} required>
              <option value="">Pilih area</option>
              {AREAS.map((a) => <option key={a.code} value={a.name}>{a.name}</option>)}
            </select>
          </label>
          {input('code', 'Kode listing', { required: true, placeholder: 'SR-CG01' })}
        </div>
        {input('title', 'Judul', { required: true, placeholder: 'Villa Tropis 3 Kamar dengan Kolam Pribadi' })}
        {input('village', 'Desa / area (tampil ke publik)', { required: true, placeholder: 'Batu Bolong, Canggu' }, 'Jangan tulis nama jalan di sini.')}
        <label className="field"><span>Deskripsi</span>
          <textarea rows={5} value={v.description} onChange={(e) => set('description', e.target.value)} />
        </label>
      </section>

      <section>
        <h2>Harga (Rupiah)</h2>
        {v.type === 'sewa' ? (
          <div className="row3">
            {input('priceMonthly', 'Per bulan', { inputMode: 'numeric', placeholder: '65.000.000' })}
            {input('priceYearly', 'Per tahun', { inputMode: 'numeric', placeholder: '700.000.000' })}
          </div>
        ) : (
          <div className="row3">
            {input('priceSale', 'Harga jual', { inputMode: 'numeric', placeholder: '9.800.000.000' })}
            {input('tenure', 'Kepemilikan', { placeholder: 'Freehold / Leasehold 25 thn' })}
          </div>
        )}
      </section>

      <section>
        <h2>Detail</h2>
        <div className="row4">
          {v.type !== 'tanah' && input('beds', 'Kamar tidur', { inputMode: 'numeric' })}
          {v.type !== 'tanah' && input('baths', 'Kamar mandi', { inputMode: 'numeric' })}
          {input('landM2', 'Luas tanah (m²)', { inputMode: 'numeric' }, '1 are = 100 m²')}
          {v.type !== 'tanah' && input('buildingM2', 'Luas bangunan (m²)', { inputMode: 'numeric' })}
        </div>
        <label className="field"><span>Fasilitas (satu per baris)</span>
          <textarea rows={5} value={amenText} onChange={(e) => { setSaved(false); setAmenText(e.target.value) }} placeholder={'Kolam renang pribadi\nWi-Fi\nAC semua kamar'} />
        </label>
      </section>

      <section>
        <h2>Lokasi asli <span className="secret">Rahasia</span></h2>
        <p className="hint">Klik peta untuk menaruh titik villa (bisa digeser). Pengunjung hanya melihat lingkaran 50 m yang digeser acak, bukan titik ini.</p>
        <div className="picker"><LocationPicker lat={v.realLat ?? null} lng={v.realLng ?? null} onChange={(lat, lng) => { set('realLat', lat); set('realLng', lng) }} /></div>
        <p className="hint">{v.realLat != null ? `Titik: ${v.realLat.toFixed(6)}, ${v.realLng!.toFixed(6)}` : 'Belum ada titik.'}</p>
        {input('streetAddress', 'Alamat lengkap (hanya untuk Anda)', { placeholder: 'Jl. ... No. ...' })}
      </section>

      <section>
        <h2>Publikasi</h2>
        <div className="row3">
          <label className="field"><span>Status</span>
            <select value={v.status} onChange={(e) => set('status', e.target.value as ListingInput['status'])}>
              <option value="draft">Draft (tersembunyi)</option>
              <option value="available">Tersedia (tampil)</option>
              <option value="rented">Tersewa</option>
              <option value="sold">Terjual</option>
            </select>
          </label>
          <label className="check"><input type="checkbox" checked={v.hideWhenClosed} onChange={(e) => set('hideWhenClosed', e.target.checked)} /> Sembunyikan jika tersewa/terjual</label>
          <label className="check"><input type="checkbox" checked={v.featured} onChange={(e) => set('featured', e.target.checked)} /> Jadikan unggulan di beranda</label>
        </div>
      </section>

      {error && <p className="form-error" role="alert" style={{ whiteSpace: 'pre-line' }}>{error}</p>}
      <div className="form-actions">
        <button className="btn btn-gold" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan listing'}</button>
        {saved && <span className="saved">Tersimpan ✓</span>}
      </div>
    </form>
  )
}
