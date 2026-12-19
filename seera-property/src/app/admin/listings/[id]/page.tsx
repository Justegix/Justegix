import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ListingForm } from '@/components/admin/ListingForm'
import { PhotoManager } from '@/components/admin/PhotoManager'
import { loadListing } from '../../data'

export const dynamic = 'force-dynamic'

export default async function EditListing({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const found = await loadListing(id)
  if (!found) notFound()
  return (
    <main className="admin wrap">
      <div className="admin-head">
        <h1>{found.input.code}</h1>
        <div className="actions">
          {found.input.status !== 'draft' && <Link className="btn btn-line" href={`/listings/${found.input.code}`} target="_blank">Lihat di website</Link>}
          <Link className="btn btn-line" href="/admin">← Semua listing</Link>
        </div>
      </div>
      <div className="photos-wrap" style={{ marginBottom: 22 }}><PhotoManager listingId={id} photos={found.photos} /></div>
      <ListingForm key={found.input.code} initial={found.input} id={id} existingCodes={[]} />
    </main>
  )
}
