'use client'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { deleteListing, setStatus } from '@/app/admin/actions'
import { STATUS_LABEL, type ListingStatus } from '@/lib/listing'

export function ListingRowActions({ id, code, status, canPublish }: { id: string; code: string; status: ListingStatus; canPublish: boolean }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const run = (fn: () => Promise<{ ok: boolean; error?: string }>) =>
    start(async () => {
      const res = await fn()
      if (!res.ok) alert(res.error)
      router.refresh()
    })
  return (
    <div className="ops">
      <a href={`/admin/listings/${id}`}>Edit</a>
      {status !== 'draft' && <a href={`/listings/${code}`} target="_blank" rel="noreferrer">Lihat</a>}
      <select
        aria-label={`Status ${code}`}
        value={status}
        disabled={pending}
        onChange={(e) => run(() => setStatus(id, e.target.value as ListingStatus))}
      >
        {(Object.keys(STATUS_LABEL) as ListingStatus[]).map((s) => (
          <option key={s} value={s} disabled={s !== 'draft' && !canPublish}>{STATUS_LABEL[s]}</option>
        ))}
      </select>
      <button type="button" disabled={pending} onClick={() => confirm(`Hapus ${code} beserta fotonya? Tidak bisa dibatalkan.`) && run(() => deleteListing(id))}>Hapus</button>
    </div>
  )
}
