import { describe, it, expect } from 'vitest'
import { prepareImage } from '@/lib/image/prepare'
import fixtureUrl from '../fixtures/gps.jpg?url'

function containsExif(bytes: Uint8Array): boolean {
  const sig = [0x45, 0x78, 0x69, 0x66, 0x00, 0x00] // "Exif\0\0"
  outer: for (let i = 0; i < bytes.length - sig.length; i++) {
    for (let j = 0; j < sig.length; j++) if (bytes[i + j] !== sig[j]) continue outer
    return true
  }
  return false
}

describe('prepareImage', () => {
  it('removes EXIF/GPS and resizes to at most 1600px', async () => {
    const original = new Uint8Array(await (await fetch(fixtureUrl)).arrayBuffer())
    expect(containsExif(original)).toBe(true) // fixture really has GPS metadata
    const file = new File([original], 'villa.jpg', { type: 'image/jpeg' })
    const out = await prepareImage(file)
    expect(containsExif(new Uint8Array(await out.arrayBuffer()))).toBe(false)
    const bmp = await createImageBitmap(out)
    expect(Math.max(bmp.width, bmp.height)).toBeLessThanOrEqual(1600)
    expect(bmp.width / bmp.height).toBeCloseTo(1.5, 1)
  })
})
