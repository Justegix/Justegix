import Link from 'next/link'
import { EMPTY_LISTING, ListingForm } from '@/components/admin/ListingForm'
import { allCodes } from '../../data'

export const dynamic = 'force-dynamic'

export default async function NewListing() {
  return (
    <main className="admin wrap">
      <div className="admin-head"><h1>Listing baru</h1><Link className="btn btn-line" href="/admin">← Kembali</Link></div>
      <p className="hint" style={{ marginBottom: 16 }}>Simpan dulu sebagai draft, lalu tambahkan foto.</p>
      <ListingForm initial={EMPTY_LISTING} existingCodes={await allCodes()} />
    </main>
  )
}
