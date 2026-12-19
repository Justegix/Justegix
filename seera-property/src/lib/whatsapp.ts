import type { PublicListing } from './listing'

export const BRAND = 'Seera Property'
export const GENERIC_MESSAGE = `Halo ${BRAND}, saya ingin bertanya tentang villa yang tersedia.`

export function buildListingMessage(l: Pick<PublicListing, 'code' | 'title' | 'village'>): string {
  return `Halo ${BRAND}, saya tertarik dengan listing ${l.code} – ${l.title} (${l.village}). Apakah masih tersedia? Saya ingin survei lokasi.`
}

export function waLink(number: string, message: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}
