'use server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { listingInputSchema, toRow, type ListingInput } from '@/lib/admin/schema'
import type { ListingStatus } from '@/lib/listing'
import { PHOTO_BUCKET } from '@/lib/repo/supabase'
import { createServerSupabase } from '@/lib/supabase/server'

type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string }

const fail = (error: string): { ok: false; error: string } => ({ ok: false, error })

function friendly(message: string): string {
  if (/listings_code_key|duplicate key/.test(message)) return 'Kode listing sudah dipakai. Gunakan kode lain.'
  if (/row-level security|permission denied/.test(message)) return 'Akun ini tidak punya akses admin.'
  if (/publish_requires_location/.test(message)) return 'Pilih lokasi villa di peta sebelum dipublikasikan'
  return 'Gagal menyimpan: ' + message
}

function refresh(code?: string) {
  revalidatePath('/', 'layout')
  if (code) revalidatePath(`/listings/${code}`)
}

export async function saveListing(input: ListingInput, id?: string): Promise<Result<{ id: string }>> {
  const parsed = listingInputSchema.safeParse(input)
  if (!parsed.success) return fail(parsed.error.issues.map((i) => i.message).join('\n'))
  const supabase = await createServerSupabase()
  const row = toRow(parsed.data)
  const q = id ? supabase.from('listings').update(row).eq('id', id) : supabase.from('listings').insert(row)
  const { data, error } = await q.select('id').single()
  if (error) return fail(friendly(error.message))
  refresh(row.code)
  return { ok: true, id: data.id as string }
}

export async function setStatus(id: string, status: ListingStatus): Promise<Result> {
  const supabase = await createServerSupabase()
  const { error } = await supabase.from('listings').update({ status }).eq('id', id)
  if (error) return fail(friendly(error.message))
  refresh()
  return { ok: true }
}

export async function deleteListing(id: string): Promise<Result> {
  const supabase = await createServerSupabase()
  const { data: photos } = await supabase.from('listing_photos').select('path').eq('listing_id', id)
  if (photos?.length) await supabase.storage.from(PHOTO_BUCKET).remove(photos.map((p) => p.path as string))
  const { error } = await supabase.from('listings').delete().eq('id', id)
  if (error) return fail(friendly(error.message))
  refresh()
  return { ok: true }
}

export async function addPhotos(listingId: string, paths: string[]): Promise<Result> {
  const supabase = await createServerSupabase()
  const { data: last } = await supabase
    .from('listing_photos').select('position').eq('listing_id', listingId).order('position', { ascending: false }).limit(1)
  const start = ((last?.[0]?.position as number | undefined) ?? -1) + 1
  const { error } = await supabase
    .from('listing_photos')
    .insert(paths.map((path, i) => ({ listing_id: listingId, path, position: start + i })))
  if (error) return fail(friendly(error.message))
  refresh()
  return { ok: true }
}

export async function savePhotoOrder(listingId: string, photoIds: string[]): Promise<Result> {
  const supabase = await createServerSupabase()
  for (const [position, id] of photoIds.entries()) {
    const { error } = await supabase.from('listing_photos').update({ position }).eq('id', id).eq('listing_id', listingId)
    if (error) return fail(friendly(error.message))
  }
  refresh()
  return { ok: true }
}

export async function deletePhoto(photoId: string): Promise<Result> {
  const supabase = await createServerSupabase()
  const { data, error } = await supabase.from('listing_photos').delete().eq('id', photoId).select('path').single()
  if (error) return fail(friendly(error.message))
  await supabase.storage.from(PHOTO_BUCKET).remove([data.path as string])
  refresh()
  return { ok: true }
}

export async function signOut() {
  const supabase = await createServerSupabase()
  await supabase.auth.signOut()
  redirect('/admin/login')
}
