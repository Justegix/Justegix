import Link from 'next/link'
import { ListingRowActions } from '@/components/admin/ListingRowActions'
import { formatShort } from '@/lib/format'
import { STATUS_LABEL, TYPE_LABEL, type ListingStatus } from '@/lib/listing'
import { signOut } from './actions'
import { listAllListings } from './data'

export const dynamic = 'force-dynamic'

const TABS: (ListingStatus | 'all')[] = ['all', 'draft', 'available', 'rented', 'sold']

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams
  const all = await listAllListings()
  const rows = status && status !== 'all' ? all.filter((r) => r.status === status) : all
  const price = (r: (typeof all)[number]) =>
    r.type === 'sewa'
      ? r.price_monthly != null ? `${formatShort(r.price_monthly)} / bln` : r.price_yearly != null ? `${formatShort(r.price_yearly)} / thn` : '—'
      : r.price_sale != null ? formatShort(r.price_sale) : '—'
  return (
    <main className="admin wrap">
      <div className="admin-head">
        <h1>Listing saya</h1>
        <div className="actions">
          <Link className="btn btn-gold" href="/admin/listings/new">+ Listing baru</Link>
          <form action={signOut}><button className="btn btn-line">Keluar</button></form>
        </div>
      </div>
      <nav className="admin-tabs">
        {TABS.map((t) => {
          const n = t === 'all' ? all.length : all.filter((r) => r.status === t).length
          const on = (status ?? 'all') === t
          return <Link key={t} className={on ? 'on' : ''} href={t === 'all' ? '/admin' : `/admin?status=${t}`}>{t === 'all' ? 'Semua' : STATUS_LABEL[t]} ({n})</Link>
        })}
      </nav>
      {rows.length === 0 ? (
        <p className="admin-empty">Belum ada listing di sini. Klik “+ Listing baru” untuk mulai.</p>
      ) : (
        <table className="admin-table">
          <thead><tr><th>Kode</th><th>Judul</th><th className="hide-md">Tipe</th><th>Harga</th><th className="hide-md">Diubah</th><th>Aksi</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><b>{r.code}</b></td>
                <td>{r.title}<br /><small>{r.village}</small>{r.real_lat == null && <div className="warn">Belum ada lokasi</div>}</td>
                <td className="hide-md">{TYPE_LABEL[r.type]}</td>
                <td>{price(r)}</td>
                <td className="hide-md">{new Date(r.updated_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                <td><ListingRowActions id={r.id} code={r.code} status={r.status} canPublish={r.real_lat != null} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  )
}
