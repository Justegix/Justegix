import { describe, it, expect } from 'vitest'
import { listingInputSchema } from '@/lib/admin/schema'

const base = {
  code: 'SR-CG01', type: 'sewa', status: 'draft', hideWhenClosed: false, title: 'Villa', area: 'Canggu',
  village: 'Batu Bolong', description: '', beds: '3', baths: '2', landM2: '300', buildingM2: '200',
  priceMonthly: '', priceYearly: '', priceSale: '', tenure: '', amenities: [], featured: false,
  streetAddress: '', realLat: null, realLng: null,
}
const messages = (input: object) => {
  const r = listingInputSchema.safeParse(input)
  return r.success ? [] : r.error.issues.map((i) => i.message)
}

describe('listingInputSchema', () => {
  it('requires a monthly or yearly price for rentals', () =>
    expect(messages(base)).toContain('Isi harga bulanan atau tahunan'))
  it('accepts a rental with only a yearly price', () =>
    expect(messages({ ...base, priceYearly: '700000000' })).toEqual([]))
  it('requires sale price and tenure for jual', () => {
    const m = messages({ ...base, type: 'jual' })
    expect(m).toContain('Isi harga jual')
    expect(m).toContain('Isi status kepemilikan (Freehold/Leasehold)')
  })
  it('ignores beds and baths for tanah', () => {
    const r = listingInputSchema.parse({ ...base, type: 'tanah', priceSale: '3500000000', tenure: 'Freehold' })
    expect(r.beds).toBeNull()
    expect(r.baths).toBeNull()
  })
  it('requires a location before publishing', () =>
    expect(messages({ ...base, priceMonthly: '1', status: 'available' })).toContain('Pilih lokasi villa di peta sebelum dipublikasikan'))
  it('rejects locations outside Bali', () =>
    expect(messages({ ...base, priceMonthly: '1', realLat: -6.2, realLng: 106.8 })).toContain('Lokasi harus di Bali'))
  it('parses dotted rupiah amounts', () =>
    expect(listingInputSchema.parse({ ...base, priceMonthly: '65.000.000' }).priceMonthly).toBe(65000000))
  it('parses plain rupiah amounts', () =>
    expect(listingInputSchema.parse({ ...base, priceMonthly: '65000000' }).priceMonthly).toBe(65000000))
  it('rejects malformed listing codes', () =>
    expect(messages({ ...base, priceMonthly: '1', code: 'villa 1' })).toContain('Format kode: SR-XX01'))
})

import { toRow } from '@/lib/admin/schema'
describe('toRow', () => {
  it('never writes the public point and clears prices that do not apply', () => {
    const row = toRow(listingInputSchema.parse({ ...base, priceMonthly: '1', priceSale: '9', realLat: -8.65, realLng: 115.13 }))
    expect(Object.keys(row).some((k) => k.startsWith('public_'))).toBe(false)
    expect(row.price_sale).toBeNull()
    expect(row.real_lat).toBe(-8.65)
  })
})
