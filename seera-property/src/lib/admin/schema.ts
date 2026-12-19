import { z } from 'zod'

const BALI = { latMin: -8.95, latMax: -8.05, lngMin: 114.4, lngMax: 115.75 }

/** "65.000.000", "65000000", 65000000, "" → number | null */
const rupiah = z
  .union([z.string(), z.number(), z.null()])
  .transform((v, ctx) => {
    if (v === null || v === '') return null
    const n = typeof v === 'number' ? v : Number(v.replace(/[.\s]/g, '').replace(/^Rp/i, ''))
    if (!Number.isFinite(n) || n < 0) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Harga tidak valid' })
      return z.NEVER
    }
    return Math.round(n)
  })

const count = z
  .union([z.string(), z.number(), z.null()])
  .transform((v, ctx) => {
    if (v === null || v === '') return null
    const n = Number(v)
    if (!Number.isInteger(n) || n < 0) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Harus berupa angka' })
      return z.NEVER
    }
    return n
  })

const text = z.string().trim()
const optText = z.string().trim().transform((v) => v || null)

export const listingInputSchema = z
  .object({
    code: text.regex(/^SR-[A-Z]{2}\d{2,}$/, 'Format kode: SR-XX01'),
    type: z.enum(['sewa', 'jual', 'tanah']),
    status: z.enum(['draft', 'available', 'rented', 'sold']),
    hideWhenClosed: z.boolean(),
    title: text.min(3, 'Judul terlalu pendek'),
    area: text.min(1, 'Pilih area'),
    village: text.min(1, 'Isi desa/area (contoh: Batu Bolong, Canggu)'),
    description: text,
    beds: count,
    baths: count,
    landM2: count,
    buildingM2: count,
    priceMonthly: rupiah,
    priceYearly: rupiah,
    priceSale: rupiah,
    tenure: optText,
    amenities: z.array(text).transform((a) => a.filter(Boolean)),
    featured: z.boolean(),
    streetAddress: optText,
    realLat: z.number().nullable(),
    realLng: z.number().nullable(),
  })
  .superRefine((v, ctx) => {
    const issue = (message: string, path: string) => ctx.addIssue({ code: z.ZodIssueCode.custom, message, path: [path] })
    if (v.type === 'sewa' && v.priceMonthly == null && v.priceYearly == null) issue('Isi harga bulanan atau tahunan', 'priceMonthly')
    if (v.type !== 'sewa') {
      if (v.priceSale == null) issue('Isi harga jual', 'priceSale')
      if (!v.tenure) issue('Isi status kepemilikan (Freehold/Leasehold)', 'tenure')
    }
    const hasPoint = v.realLat != null && v.realLng != null
    if (v.status !== 'draft' && !hasPoint) issue('Pilih lokasi villa di peta sebelum dipublikasikan', 'realLat')
    if (
      hasPoint &&
      (v.realLat! < BALI.latMin || v.realLat! > BALI.latMax || v.realLng! < BALI.lngMin || v.realLng! > BALI.lngMax)
    )
      issue('Lokasi harus di Bali', 'realLat')
  })
  .transform((v) => (v.type === 'tanah' ? { ...v, beds: null, baths: null, buildingM2: null } : v))

export type ListingInput = z.input<typeof listingInputSchema>
export type ListingData = z.output<typeof listingInputSchema>

/** Maps validated form data to database columns. Never writes public_lat/public_lng (the DB trigger owns them). */
export function toRow(d: ListingData) {
  return {
    code: d.code,
    type: d.type,
    status: d.status,
    hide_when_closed: d.hideWhenClosed,
    title: d.title,
    area: d.area,
    village: d.village,
    description: d.description,
    beds: d.beds,
    baths: d.baths,
    land_m2: d.landM2,
    building_m2: d.buildingM2,
    price_monthly: d.type === 'sewa' ? d.priceMonthly : null,
    price_yearly: d.type === 'sewa' ? d.priceYearly : null,
    price_sale: d.type === 'sewa' ? null : d.priceSale,
    tenure: d.type === 'sewa' ? null : d.tenure,
    amenities: d.amenities,
    featured: d.featured,
    street_address: d.streetAddress,
    real_lat: d.realLat,
    real_lng: d.realLng,
  }
}
