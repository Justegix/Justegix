import type { PublicListing } from '../listing'
import data from './fixture-data.json'
import { applyFilters, countByArea, pickFeatured, type ListingRepo } from './types'

/** Sample listings from the approved preview. Used for local preview and tests only. */
export const FIXTURE_LISTINGS = data as PublicListing[]

export function fixtureRepo(rows: PublicListing[] = FIXTURE_LISTINGS): ListingRepo {
  return {
    async list(f) { return applyFilters(rows, f) },
    async byCode(code) { return rows.find((l) => l.code === code) ?? null },
    async featured(area, limit = 3) { return pickFeatured(rows, area, limit) },
    async areaCounts() { return countByArea(rows) },
  }
}
