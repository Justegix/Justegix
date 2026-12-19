import type { ListingFilters } from '../filters'
import { mainPrice, type PublicListing } from '../listing'

export interface ListingRepo {
  list(f: ListingFilters): Promise<PublicListing[]>
  byCode(code: string): Promise<PublicListing | null>
  featured(area: string, limit?: number): Promise<PublicListing[]>
  areaCounts(): Promise<Record<string, number>>
}

/** Shared filtering/sorting so the fixture and Supabase repos behave the same. */
export function applyFilters(rows: PublicListing[], f: ListingFilters): PublicListing[] {
  const out = rows.filter((l) => {
    if (f.type && l.type !== f.type) return false
    if (f.area && l.area.toLowerCase() !== f.area.toLowerCase()) return false
    if (f.minBeds && (l.beds ?? 0) < f.minBeds) return false
    if (f.priceMin != null || f.priceMax != null) {
      const v = mainPrice(l).value
      if (f.priceMin != null && v < f.priceMin) return false
      if (f.priceMax != null && v > f.priceMax) return false
    }
    return true
  })
  if (f.sort === 'low') out.sort((a, b) => mainPrice(a).value - mainPrice(b).value)
  else if (f.sort === 'high') out.sort((a, b) => mainPrice(b).value - mainPrice(a).value)
  else out.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  return out
}

export function pickFeatured(rows: PublicListing[], area: string, limit = 3): PublicListing[] {
  return rows
    .filter((l) => l.area === area && l.status === 'available')
    .sort((a, b) => Number(b.featured) - Number(a.featured) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit)
}

export function countByArea(rows: PublicListing[]): Record<string, number> {
  const out: Record<string, number> = {}
  for (const l of rows) out[l.area] = (out[l.area] ?? 0) + 1
  return out
}
