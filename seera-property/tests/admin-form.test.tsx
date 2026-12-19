import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), refresh: vi.fn(), push: vi.fn() }) }))
vi.mock('@/app/admin/actions', () => ({ saveListing: vi.fn() }))
vi.mock('@/components/Maps', () => ({ LocationPicker: () => null }))

import { EMPTY_LISTING, ListingForm } from '@/components/admin/ListingForm'

describe('ListingForm', () => {
  it('suggests the next code for the chosen area on a new listing', () => {
    render(<ListingForm initial={EMPTY_LISTING} existingCodes={['SR-CG01', 'SR-CG04', 'SR-UB01']} />)
    fireEvent.change(screen.getByLabelText('Area'), { target: { value: 'Canggu' } })
    expect(screen.getByLabelText('Kode listing')).toHaveValue('SR-CG05')
  })

  it('keeps the existing code when editing', () => {
    render(<ListingForm initial={{ ...EMPTY_LISTING, code: 'SR-CG02', area: 'Canggu' }} id="x" existingCodes={[]} />)
    fireEvent.change(screen.getByLabelText('Area'), { target: { value: 'Ubud' } })
    expect(screen.getByLabelText('Kode listing')).toHaveValue('SR-CG02')
  })

  it('hides bedroom fields for land', () => {
    render(<ListingForm initial={{ ...EMPTY_LISTING, type: 'tanah' }} existingCodes={[]} />)
    expect(screen.queryByLabelText('Kamar tidur')).toBeNull()
    expect(screen.getByLabelText('Harga jual')).toBeInTheDocument()
  })
})
