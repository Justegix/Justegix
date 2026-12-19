import { describe, it, expect, vi } from 'vitest'
import { normalizeWhatsApp, OWNER_WHATSAPP } from '@/lib/config'

describe('normalizeWhatsApp', () => {
  it('normalises local 0-prefixed numbers with dashes', () => {
    expect(normalizeWhatsApp('0812-3456-7890')).toBe('6281234567890')
  })
  it('normalises +62 with spaces', () => {
    expect(normalizeWhatsApp('+62 812 3456 7890')).toBe('6281234567890')
  })
  it('normalises numbers starting with 8', () => {
    expect(normalizeWhatsApp('812 3456 7890')).toBe('6281234567890')
  })
  it('keeps already-normalised numbers', () => {
    expect(normalizeWhatsApp('6281234567890')).toBe('6281234567890')
  })
  it('rejects numbers that are too short', () => {
    expect(() => normalizeWhatsApp('12')).toThrow()
  })
})

describe('owner WhatsApp', () => {
  it('accepts a pasted wa.me link', () => {
    expect(normalizeWhatsApp('https://wa.me/6283197181907')).toBe('6283197181907')
  })
  it("defaults to the owner's number when no env var is set", async () => {
    vi.resetModules()
    vi.stubEnv('NEXT_PUBLIC_WHATSAPP_NUMBER', '')
    vi.stubEnv('DATA_SOURCE', 'supabase')
    const { config } = await import('@/lib/config')
    expect(OWNER_WHATSAPP).toBe('6283197181907')
    expect(config.whatsapp).toBe('6283197181907')
    vi.unstubAllEnvs()
  })
})
