import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Footer } from '@/components/Footer'
import { Gallery } from '@/components/Gallery'
import { Icon } from '@/components/Icon'
import { AreaMap } from '@/components/Maps'
import { PriceBox } from '@/components/PriceBox'
import { config } from '@/lib/config'
import { STATUS_LABEL, TYPE_LABEL, type PublicListing } from '@/lib/listing'
import { getRepo } from '@/lib/repo'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ code: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = await getRepo().byCode(decodeURIComponent((await params).code))
  return { title: l ? `${l.title} — ${l.village} | Seera Property` : 'Listing tidak ditemukan — Seera Property' }
}

function facts(l: PublicListing): [string, string][] {
  if (l.type === 'tanah') return [['Luas tanah', `${(l.landM2 ?? 0) / 100} are`], ['Status', l.tenure ?? '-'], ['Tipe', 'Tanah'], ['Kode', l.code]]
  return [
    ['Kamar tidur', String(l.beds ?? '-')],
    ['Kamar mandi', String(l.baths ?? '-')],
    ['Luas tanah', l.landM2 ? `${l.landM2} m²` : '-'],
    ['Luas bangunan', l.buildingM2 ? `${l.buildingM2} m²` : '-'],
  ]
}

export default async function ListingDetail({ params }: Props) {
  const l = await getRepo().byCode(decodeURIComponent((await params).code))
  if (!l) notFound()
  return (
    <main>
      <div className="wrap">
        <div className="crumbs">
          <Link href="/">Beranda</Link> &nbsp;›&nbsp; <Link href={`/listings?type=${l.type}`}>{TYPE_LABEL[l.type]}</Link> &nbsp;›&nbsp;{' '}
          <span style={{ color: 'var(--gold)' }}>{l.code}</span>
        </div>
        <Gallery photos={l.photos} alt={l.title} />
        <div className="detail">
          <div>
            <div className="tags">
              <span className="tag">{l.status === 'available' ? TYPE_LABEL[l.type] : STATUS_LABEL[l.status]}</span>
              {l.tenure && <span className="tag">{l.tenure}</span>}
              <span className="tag">{l.code}</span>
            </div>
            <h1>{l.title}</h1>
            <div className="loc" style={{ fontSize: 15 }}><Icon name="pin" />{l.village}, Bali</div>
            <div className="facts">
              {facts(l).map(([k, v]) => <div key={k} className="fact"><span>{k}</span><b>{v}</b></div>)}
            </div>
            {l.description && (<><h2>Deskripsi</h2><p className="desc">{l.description}</p></>)}
            {l.amenities.length > 0 && (
              <>
                <h2>Fasilitas</h2>
                <div className="amen">{l.amenities.map((a) => <div key={a}><Icon name="check" />{a}</div>)}</div>
              </>
            )}
            <h2>Perkiraan Lokasi</h2>
            <div className="minimap-box"><AreaMap lat={l.lat} lng={l.lng} /></div>
            <div className="privacy">
              <Icon name="lock" />
              <div>
                Demi privasi pemilik, peta hanya menampilkan <b>perkiraan area dalam radius ±50 meter</b>. Alamat dan titik lokasi
                persis akan kami kirimkan lewat WhatsApp saat Anda menjadwalkan survei.
              </div>
            </div>
          </div>
          <aside className="side"><PriceBox listing={l} whatsapp={config.whatsapp} /></aside>
        </div>
      </div>
      <Footer whatsapp={config.whatsapp} />
    </main>
  )
}
