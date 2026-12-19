import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ListingCard } from '@/components/ListingCard'
import { PriceBox } from '@/components/PriceBox'
import type { PublicListing } from '@/lib/listing'

vi.mock('next/link', () => ({ default: ({ href, children, ...p }: { href: string; children: React.ReactNode }) => <a href={href} {...p}>{children}</a> }))

const rent: PublicListing = {
  id: '1', code: 'SR-CG01', type: 'sewa', status: 'available', title: 'Villa Tropis', area: 'Canggu',
  village: 'Batu Bolong, Canggu', description: '', beds: 3, baths: 3, landM2: 300, buildingM2: 220,
  priceMonthly: 65e6, priceYearly: 7e8, priceSale: null, tenure: null, amenities: [], featured: false,
  lat: -8.65, lng: 115.13, photos: [], createdAt: '2026-01-01T00:00:00Z',
}
const land: PublicListing = { ...rent, code: 'SR-TB01', type: 'tanah', beds: null, baths: null, landM2: 1000, priceMonthly: null, priceYearly: null, priceSale: 35e8, tenure: 'Freehold' }

describe('ListingCard', () => {
  it('shows yearly unit when only yearly price exists', () => {
    render(<ListingCard listing={{ ...rent, priceMonthly: null }} />)
    expect(screen.getByText('/ tahun')).toBeInTheDocument()
  })
  it('shows land size in are and no room counts for tanah', () => {
    render(<ListingCard listing={land} />)
    expect(screen.getByText(/10 are/)).toBeInTheDocument()
    expect(screen.queryByText(/KT/)).toBeNull()
  })
  it('labels rented listings', () => {
    render(<ListingCard listing={{ ...rent, status: 'rented' }} />)
    expect(screen.getByText('Tersewa')).toBeInTheDocument()
  })
  it('links to the detail page', () => {
    render(<ListingCard listing={rent} />)
    expect(screen.getByRole('link').getAttribute('href')).toBe('/listings/SR-CG01')
  })
})

describe('PriceBox', () => {
  it('hides the yearly toggle when there is no yearly price', () => {
    render(<PriceBox listing={{ ...rent, priceYearly: null }} whatsapp="6281234567890" />)
    expect(screen.queryByRole('button', { name: 'Tahunan' })).toBeNull()
  })
  it('links WhatsApp with the listing message', () => {
    render(<PriceBox listing={rent} whatsapp="6281234567890" />)
    const href = screen.getByRole('link', { name: /WhatsApp/ }).getAttribute('href')!
    expect(href.startsWith('https://wa.me/6281234567890?text=')).toBe(true)
    expect(href).toContain(encodeURIComponent('listing SR-CG01'))
  })
  it('shows the sale price for jual', () => {
    render(<PriceBox listing={{ ...land, type: 'jual' }} whatsapp="6281234567890" />)
    expect(screen.getByText(/Rp 3\.500\.000\.000/)).toBeInTheDocument()
  })
})
