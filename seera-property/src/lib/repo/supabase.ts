import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { config } from '../config'
import type { PublicListing } from '../listing'
import { applyFilters, countByArea, pickFeatured, type ListingRepo } from './types'

/** Columns read from the public_listings view. Must never include real_* or street_address. */
export const PUBLIC_SELECT =
  'id,code,type,status,title,area,village,description,beds,baths,land_m2,building_m2,' +
  'price_monthly,price_yearly,price_sale,tenure,amenities,featured,lat,lng,photos,created_at'

export const PHOTO_BUCKET = 'listing-photos'

type Row = Record<string, unknown>
const num = (v: unknown) => (v == null ? null : Number(v))

export function rowToPublicListing(row: Row, photoUrl: (path: string) => string): PublicListing {
  return {
    id: String(row.id),
    code: String(row.code),
    type: row.type as PublicListing['type'],
    status: row.status as PublicListing['status'],
    title: String(row.title),
    area: String(row.area),
    village: String(row.village),
    description: String(row.description ?? ''),
    beds: num(row.beds),
    baths: num(row.baths),
    landM2: num(row.land_m2),
    buildingM2: num(row.building_m2),
    priceMonthly: num(row.price_monthly),
    priceYearly: num(row.price_yearly),
    priceSale: num(row.price_sale),
    tenure: (row.tenure as string | null) ?? null,
    amenities: (row.amenities as string[] | null) ?? [],
    featured: Boolean(row.featured),
    lat: Number(row.lat),
    lng: Number(row.lng),
    photos: ((row.photos as string[] | null) ?? []).map(photoUrl),
    createdAt: String(row.created_at),
  }
}

export function supabaseRepo(client: SupabaseClient = createClient(config.supabaseUrl, config.supabaseAnonKey)): ListingRepo {
  const photoUrl = (path: string) => client.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl
  async function all(): Promise<PublicListing[]> {
    const { data, error } = await client.from('public_listings').select(PUBLIC_SELECT)
    if (error) throw new Error(`Gagal memuat listing: ${error.message}`)
    return (data as unknown as Row[]).map((r) => rowToPublicListing(r, photoUrl))
  }
  return {
    async list(f) { return applyFilters(await all(), f) },
    async byCode(code) {
      const { data, error } = await client.from('public_listings').select(PUBLIC_SELECT).eq('code', code).maybeSingle()
      if (error) throw new Error(`Gagal memuat listing: ${error.message}`)
      return data ? rowToPublicListing(data as unknown as Row, photoUrl) : null
    },
    async featured(area, limit = 3) { return pickFeatured(await all(), area, limit) },
    async areaCounts() { return countByArea(await all()) },
  }
}
