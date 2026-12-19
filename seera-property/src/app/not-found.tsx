import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="wrap empty">
      <h2 style={{ fontFamily: 'var(--serif)', fontSize: 36 }}>Halaman tidak ditemukan</h2>
      <p>Listing ini mungkin sudah tidak tersedia.</p>
      <Link className="btn btn-line" href="/listings">Lihat semua listing</Link>
    </main>
  )
}
