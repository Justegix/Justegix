'use client'
/* eslint-disable @next/next/no-img-element */
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { addPhotos, deletePhoto, savePhotoOrder } from '@/app/admin/actions'
import { prepareImage } from '@/lib/image/prepare'
import { PHOTO_BUCKET } from '@/lib/repo/supabase'
import { createBrowserSupabase } from '@/lib/supabase/browser'

export type AdminPhoto = { id: string; url: string }

export function PhotoManager({ listingId, photos: initial }: { listingId: string; photos: AdminPhoto[] }) {
  const router = useRouter()
  const [photos, setPhotos] = useState(initial)
  const [status, setStatus] = useState('')

  async function upload(files: FileList | null) {
    if (!files?.length) return
    const supabase = createBrowserSupabase()
    const paths: string[] = []
    for (const [i, file] of [...files].entries()) {
      setStatus(`Memproses foto ${i + 1} dari ${files.length}…`)
      try {
        const blob = await prepareImage(file)
        const ext = blob.type === 'image/webp' ? 'webp' : 'jpg'
        const path = `${listingId}/${crypto.randomUUID()}.${ext}`
        const { error } = await supabase.storage.from(PHOTO_BUCKET).upload(path, blob, { contentType: blob.type })
        if (error) throw error
        paths.push(path)
      } catch (e) {
        setStatus(`Gagal mengunggah ${file.name}: ${(e as Error).message}`)
        return
      }
    }
    const res = await addPhotos(listingId, paths)
    setStatus(res.ok ? `${paths.length} foto ditambahkan` : res.error)
    router.refresh()
  }

  async function move(i: number, dir: -1 | 1) {
    const next = [...photos]
    const j = i + dir
    if (j < 0 || j >= next.length) return
    ;[next[i], next[j]] = [next[j], next[i]]
    setPhotos(next)
    const res = await savePhotoOrder(listingId, next.map((p) => p.id))
    if (!res.ok) setStatus(res.error)
  }

  async function remove(id: string) {
    if (!confirm('Hapus foto ini?')) return
    const res = await deletePhoto(id)
    if (!res.ok) return setStatus(res.error)
    setPhotos((p) => p.filter((x) => x.id !== id))
  }

  return (
    <section>
      <h2>Foto</h2>
      <p className="hint">Foto pertama jadi foto utama. Foto otomatis dikecilkan dan data GPS di dalamnya dihapus.</p>
      <div className="photo-grid">
        {photos.map((p, i) => (
          <div key={p.id} className="photo-item">
            <img src={p.url} alt="" />
            {i === 0 && <span className="main-badge">Utama</span>}
            <div className="photo-actions">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Geser ke kiri">←</button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === photos.length - 1} aria-label="Geser ke kanan">→</button>
              <button type="button" onClick={() => remove(p.id)} aria-label="Hapus foto">Hapus</button>
            </div>
          </div>
        ))}
        <label className="photo-add">
          <input type="file" accept="image/*" multiple hidden onChange={(e) => upload(e.target.files)} />
          + Tambah foto
        </label>
      </div>
      {status && <p className="hint">{status}</p>}
    </section>
  )
}
