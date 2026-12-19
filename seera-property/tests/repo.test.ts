import { describe, it, expect } from 'vitest'
import { PUBLIC_SELECT, rowToPublicListing } from '@/lib/repo/supabase'
import { fixtureRepo, FIXTURE_LISTINGS } from '@/lib/repo/fixture'
import { mainPrice } from '@/lib/listing'

const sampleRow = {
  id: 'x', code: 'SR-CG01', type: 'sewa', status: 'available', title: 'T', area: 'Canggu', village: 'V',
  description: '', beds: 3, baths: 2, land_m2: 300, building_m2: 200, price_monthly: 65000000,
  price_yearly: null, price_sale: null, tenure: null, amenities: ['Wi-Fi'], featured: true,
  lat: -8.65, lng: 115.13, photos: ['a.jpg'], created_at: '2026-01-01T00:00:00Z',
}

describe('supabase mapping', () => {
  it('never selects private columns', () => expect(PUBLIC_SELECT).not.toMatch(/real_|street_address/))
  it('maps rows to PublicListing with photo URLs', () =>
    expect(rowToPublicListing(sampleRow, (p) => `https://cdn/${p}`)).toMatchObject({
      landM2: 300, priceMonthly: 65000000, lat: -8.65, photos: ['https://cdn/a.jpg'], createdAt: '2026-01-01T00:00:00Z',
    }))
})

describe('fixture repo', () => {
  const repo = fixtureRepo()
  it('filters by type', async () => {
    const rows = await repo.list({ type: 'jual', sort: 'new' })
    expect(rows.length).toBeGreaterThan(0)
    expect(rows.every((l) => l.type === 'jual')).toBe(true)
  })
  it('filters by minimum bedrooms', async () => {
    const rows = await repo.list({ minBeds: 4, sort: 'new' })
    expect(rows.length).toBeGreaterThan(0)
    expect(rows.every((l) => (l.beds ?? 0) >= 4)).toBe(true)
  })
  it('sorts by price ascending', async () => {
    const values = (await repo.list({ sort: 'low' })).map((l) => mainPrice(l).value)
    expect(values).toEqual([...values].sort((a, b) => a - b))
  })
  it('finds by code', async () => {
    expect(await repo.byCode('SR-CG01')).not.toBeNull()
    expect(await repo.byCode('NOPE')).toBeNull()
  })
  it('returns featured listings for an area', async () => {
    const rows = await repo.featured('Canggu', 3)
    expect(rows.length).toBe(3)
    expect(rows.every((l) => l.area === 'Canggu')).toBe(true)
  })
  it('counts listings per area', async () => expect((await repo.areaCounts()).Ubud).toBe(2))
  it('fixture data has no private fields', () => expect(JSON.stringify(FIXTURE_LISTINGS)).not.toMatch(/real_|street/))
})
