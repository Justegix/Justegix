'use client'
import { useState } from 'react'
import { formatFull } from '@/lib/format'
import { STATUS_LABEL, type PublicListing } from '@/lib/listing'
import { buildListingMessage, waLink, BRAND } from '@/lib/whatsapp'
import { Icon } from './Icon'

export function PriceBox({ listing: l, whatsapp }: { listing: PublicListing; whatsapp: string }) {
  const periods = l.type === 'sewa'
    ? ([['monthly', 'Bulanan', l.priceMonthly, '/ bulan'], ['yearly', 'Tahunan', l.priceYearly, '/ tahun']] as const).filter(
        ([, , v]) => v != null,
      )
    : []
  const [period, setPeriod] = useState(periods[0]?.[0] ?? 'monthly')
  const current = periods.find(([k]) => k === period)
  const value = l.type === 'sewa' ? current?.[2] ?? 0 : l.priceSale ?? 0
  const available = l.status === 'available'

  return (
    <div className="pricebox">
      <div className="avail" style={available ? undefined : { color: 'var(--muted)' }}>
        <i style={available ? undefined : { background: 'var(--muted)' }} />
        {available ? 'Tersedia sekarang' : STATUS_LABEL[l.status]}
      </div>
      {periods.length > 1 ? (
        <div className="period">
          {periods.map(([k, label]) => (
            <button key={k} type="button" className={k === period ? 'on' : ''} onClick={() => setPeriod(k)}>
              {label}
            </button>
          ))}
        </div>
      ) : (
        <div style={{ height: 16 }} />
      )}
      <div style={{ fontSize: 13, color: 'var(--muted)', fontWeight: 600 }}>{l.type === 'sewa' ? 'Harga sewa' : 'Harga jual'}</div>
      <div className="bigprice">
        {formatFull(value)} {current && <small>{current[3]}</small>}
      </div>
      <a className="btn btn-wa" href={waLink(whatsapp, buildListingMessage(l))} target="_blank" rel="noopener">
        <Icon name="wa" /> Hubungi via WhatsApp
      </a>
      <div className="note">
        Tanyakan ketersediaan &amp; jadwalkan survei.
        <br />
        Biasanya kami membalas dalam 1 jam.
      </div>
      <div className="agent">
        <div className="av">S</div>
        <div>
          <b>{BRAND}</b>
          <span>Pemilik listing · +{whatsapp}</span>
        </div>
      </div>
    </div>
  )
}
