import type { ListingInput } from '@/lib/admin/schema'
import { PHOTO_BUCKET } from '@/lib/repo/supabase'
import { createServerSupabase } from '@/lib/supabase/server'

export type AdminListingRow = {
  id: string; code: string; title: string; type: 'sewa' | 'jual' | 'tanah'; status: 'draft' | 'available' | 'rented' | 'sold'
  village: string; price_monthly: number | null; price_yearly: number | null; price_sale: number | null
  real_lat: number | null; updated_at: string
}

export async function listAllListings(): Promise<AdminListingRow[]> {
  const supabase = await createServerSupabase()
  const { data, error } = await supabase
    .from('listings')
    .select('id, code, title, type, status, village, price_monthly, price_yearly, price_sale, real_lat, updated_at')
    .order('updated_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []) as AdminListingRow[]
}

export async function allCodes(): Promise<string[]> {
  const supabase = await createServerSupabase()
  const { data } = await supabase.from('listings').select('code')
  return (data ?? []).map((r: { code: string }) => r.code)
}

const s = (v: unknown) => (v == null ? '' : String(v))

export async function loadListing(id: string): Promise<{ input: ListingInput; photos: { id: string; url: string }[] } | null> {
  const supabase = await createServerSupabase()
  const { data: r } = await supabase.from('listings').select('*').eq('id', id).maybeSingle()
  if (!r) return null
  const { data: photos } = await supabase
    .from('listing_photos')
    .select('id, path')
    .eq('listing_id', id)
    .order('position')
    .order('id')
  return {
    input: {
      code: r.code, type: r.type, status: r.status, hideWhenClosed: r.hide_when_closed, title: r.title, area: r.area,
      village: r.village, description: r.description ?? '', beds: s(r.beds), baths: s(r.baths), landM2: s(r.land_m2),
      buildingM2: s(r.building_m2), priceMonthly: s(r.price_monthly), priceYearly: s(r.price_yearly), priceSale: s(r.price_sale),
      tenure: s(r.tenure), amenities: r.amenities ?? [], featured: r.featured, streetAddress: s(r.street_address),
      realLat: r.real_lat, realLng: r.real_lng,
    },
    photos: (photos ?? []).map((p: { id: string; path: string }) => ({
      id: p.id,
      url: supabase.storage.from(PHOTO_BUCKET).getPublicUrl(p.path).data.publicUrl,
    })),
  }
}
