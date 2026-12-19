import { describe, it, expect } from 'vitest'
import { isAdminPath } from '@/lib/admin/paths'

describe('isAdminPath', () => {
  it('guards admin pages', () => {
    expect(isAdminPath('/admin')).toBe(true)
    expect(isAdminPath('/admin/listings/x')).toBe(true)
  })
  it('leaves login and public pages open', () => {
    expect(isAdminPath('/admin/login')).toBe(false)
    expect(isAdminPath('/listings')).toBe(false)
    expect(isAdminPath('/administrator')).toBe(false)
  })
})
