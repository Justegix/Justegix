import type { ListingType } from './listing'

export interface ListingFilters {
  type?: ListingType
  area?: string
  minBeds?: number
  priceMin?: number
  priceMax?: number
  sort: 'new' | 'low' | 'high'
}

type Params = Record<string, string | string[] | undefined>
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)

export function parseFilters(sp: Params): ListingFilters {
  const f: ListingFilters = { sort: 'new' }
  const type = one(sp.type)
  if (type === 'sewa' || type === 'jual' || type === 'tanah') f.type = type
  const area = one(sp.area)?.trim()
  if (area) f.area = area
  const beds = Number(one(sp.beds))
  if (Number.isInteger(beds) && beds > 0) f.minBeds = beds
  const m = /^(\d+)-(\d+)$/.exec(one(sp.price) ?? '')
  if (m) {
    f.priceMin = Number(m[1])
    f.priceMax = Number(m[2])
  }
  const sort = one(sp.sort)
  if (sort === 'low' || sort === 'high') f.sort = sort
  return f
}
