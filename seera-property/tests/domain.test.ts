import { describe, it, expect } from 'vitest'
import { formatShort, formatFull } from '@/lib/format'
import { mainPrice, type PublicListing } from '@/lib/listing'
import { buildListingMessage, waLink } from '@/lib/whatsapp'
import { parseFilters } from '@/lib/filters'
import { nextCode, areaCode } from '@/lib/areas'

const base: PublicListing = {
  id: '1', code: 'SR-CG01', type: 'sewa', status: 'available', title: 'Villa', area: 'Canggu',
  village: 'Batu Bolong, Canggu', description: '', beds: 3, baths: 3, landM2: 300, buildingM2: 220,
  priceMonthly: null, priceYearly: null, priceSale: null, tenure: null, amenities: [], featured: false,
  lat: -8.65, lng: 115.13, photos: [], createdAt: '2026-01-01T00:00:00Z',
}
const rent = { ...base }
const sale: PublicListing = { ...base, type: 'jual', tenure: 'Freehold' }

describe('format', () => {
  it('formats millions as jt', () => expect(formatShort(65_000_000)).toBe('65 jt'))
  it('formats billions as M with one decimal', () => expect(formatShort(9_800_000_000)).toBe('9,8 M'))
  it('formats full rupiah', () => expect(formatFull(65_000_000)).toBe('Rp 65.000.000'))
})

describe('mainPrice', () => {
  it('prefers monthly for rentals', () =>
    expect(mainPrice({ ...rent, priceMonthly: 65e6, priceYearly: 7e8 })).toEqual({ value: 65e6, unit: '/ bulan' }))
  it('falls back to yearly when monthly is missing', () =>
    expect(mainPrice({ ...rent, priceMonthly: null, priceYearly: 7e8 })).toEqual({ value: 7e8, unit: '/ tahun' }))
  it('uses sale price for jual', () =>
    expect(mainPrice({ ...sale, priceSale: 42e8 })).toEqual({ value: 42e8, unit: '' }))
})

describe('whatsapp', () => {
  it('builds the exact listing message', () =>
    expect(buildListingMessage({ code: 'SR-CG01', title: 'Villa Tropis', village: 'Batu Bolong, Canggu' })).toBe(
      'Halo Seera Property, saya tertarik dengan listing SR-CG01 – Villa Tropis (Batu Bolong, Canggu). Apakah masih tersedia? Saya ingin survei lokasi.',
    ))
  it('encodes the message in the wa.me link', () =>
    expect(waLink('6281234567890', 'Halo a&b')).toBe('https://wa.me/6281234567890?text=Halo%20a%26b'))
})

describe('parseFilters', () => {
  it('parses valid params', () =>
    expect(parseFilters({ type: 'sewa', area: 'Ubud', beds: '2', price: '0-40000000', sort: 'low' })).toEqual({
      type: 'sewa', area: 'Ubud', minBeds: 2, priceMin: 0, priceMax: 40000000, sort: 'low',
    }))
  it('drops invalid params', () => expect(parseFilters({ type: 'hacker', beds: 'x', price: 'abc' })).toEqual({ sort: 'new' }))
})

describe('codes', () => {
  it('increments per area prefix', () => expect(nextCode('Canggu', ['SR-CG01', 'SR-CG02', 'SR-UB01'])).toBe('SR-CG03'))
  it('uses XX for unknown areas', () => expect(nextCode('Kintamani', [])).toBe('SR-XX01'))
  it('maps known area codes', () => expect(areaCode('Ubud')).toBe('UB'))
})
