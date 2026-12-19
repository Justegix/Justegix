export type ListingType = 'sewa' | 'jual' | 'tanah'
export type ListingStatus = 'draft' | 'available' | 'rented' | 'sold'

/** A listing as the public is allowed to see it: never contains the real location or street address. */
export interface PublicListing {
  id: string
  code: string
  type: ListingType
  status: ListingStatus
  title: string
  area: string
  village: string
  description: string
  beds: number | null
  baths: number | null
  landM2: number | null
  buildingM2: number | null
  priceMonthly: number | null
  priceYearly: number | null
  priceSale: number | null
  tenure: string | null
  amenities: string[]
  featured: boolean
  /** Fuzzed public point (15–45 m from the real one). */
  lat: number
  lng: number
  photos: string[]
  createdAt: string
}

export const TYPE_LABEL: Record<ListingType, string> = { sewa: 'Disewa', jual: 'Dijual', tanah: 'Tanah' }
export const STATUS_LABEL: Record<ListingStatus, string> = {
  available: 'Tersedia',
  rented: 'Tersewa',
  sold: 'Terjual',
  draft: 'Draft',
}

export type PriceUnit = '/ bulan' | '/ tahun' | ''

export function mainPrice(l: PublicListing): { value: number; unit: PriceUnit } {
  if (l.type === 'sewa') {
    if (l.priceMonthly != null) return { value: l.priceMonthly, unit: '/ bulan' }
    return { value: l.priceYearly ?? 0, unit: '/ tahun' }
  }
  return { value: l.priceSale ?? 0, unit: '' }
}
