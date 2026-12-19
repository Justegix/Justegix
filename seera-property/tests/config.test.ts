import { describe, it, expect } from 'vitest'
import { normalizeWhatsApp } from '@/lib/config'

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
