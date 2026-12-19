import Link from 'next/link'
import { waLink, GENERIC_MESSAGE } from '@/lib/whatsapp'
import { Logo } from './Logo'

export function Footer({ whatsapp }: { whatsapp: string }) {
  return (
    <footer>
      <div className="wrap">
        <div className="cols">
          <div>
            <Logo />
            <p style={{ fontSize: 14, lineHeight: 1.7, maxWidth: 340, marginTop: 16 }}>
              Villa pilihan untuk disewa dan dijual di seluruh Bali. Lokasi ditampilkan sebagai perkiraan area; detail alamat
              diberikan langsung lewat WhatsApp.
            </p>
          </div>
          <div>
            <h5>Jelajahi</h5>
            <Link href="/listings?type=sewa">Villa Disewa</Link>
            <Link href="/listings?type=jual">Villa Dijual</Link>
            <Link href="/listings?type=tanah">Tanah</Link>
          </div>
          <div>
            <h5>Area</h5>
            {['Canggu', 'Ubud', 'Seminyak', 'Uluwatu'].map((a) => (
              <Link key={a} href={`/listings?area=${a}`}>{a}</Link>
            ))}
          </div>
          <div>
            <h5>Kontak</h5>
            <a href={waLink(whatsapp, GENERIC_MESSAGE)} target="_blank" rel="noopener">WhatsApp</a>
          </div>
        </div>
        <div className="copy">© {new Date().getFullYear()} Seera Property. Semua hak dilindungi.</div>
      </div>
    </footer>
  )
}
