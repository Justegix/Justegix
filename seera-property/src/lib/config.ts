/** Normalises an Indonesian WhatsApp number to international digits, e.g. "6281234567890". */
export function normalizeWhatsApp(input: string): string {
  let digits = input.replace(/\D/g, '')
  if (digits.startsWith('0')) digits = '62' + digits.slice(1)
  else if (digits.startsWith('8')) digits = '62' + digits
  if (!/^62\d{8,13}$/.test(digits)) {
    throw new Error(`Nomor WhatsApp tidak valid: "${input}"`)
  }
  return digits
}

/** Seera Property's WhatsApp (https://wa.me/6283197181907). NEXT_PUBLIC_WHATSAPP_NUMBER can override it. */
export const OWNER_WHATSAPP = '6283197181907'

export type DataSource = 'supabase' | 'fixture'

const dataSource: DataSource = process.env.DATA_SOURCE === 'fixture' ? 'fixture' : 'supabase'
const rawWhatsApp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? ''

export const config = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
  whatsapp: rawWhatsApp ? normalizeWhatsApp(rawWhatsApp) : OWNER_WHATSAPP,
  dataSource,
}
