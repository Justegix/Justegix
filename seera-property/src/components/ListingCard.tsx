import Link from 'next/link'
import { formatShort } from '@/lib/format'
import { mainPrice, STATUS_LABEL, TYPE_LABEL, type PublicListing } from '@/lib/listing'
import { Icon } from './Icon'
import { Photo } from './Photo'

export function ListingCard({ listing: l, highlighted = false }: { listing: PublicListing; highlighted?: boolean }) {
  const p = mainPrice(l)
  const badge = l.status === 'available' ? TYPE_LABEL[l.type] : STATUS_LABEL[l.status]
  return (
    <Link href={`/listings/${l.code}`} className={`card${highlighted ? ' hl' : ''}`} data-code={l.code}>
      <div className="ph">
        <Photo src={l.photos[0]} alt={l.title} />
        <span className="code">{l.code}</span>
        <span className="status">{badge}</span>
      </div>
      <div className="cb">
        <div className="tags">
          {l.type === 'sewa' ? (
            <>
              {l.priceMonthly != null && <span className="tag">Bulanan</span>}
              {l.priceYearly != null && <span className="tag">Tahunan</span>}
            </>
          ) : (
            l.tenure && <span className="tag">{l.tenure}</span>
          )}
        </div>
        <h3>{l.title}</h3>
        <div className="loc"><Icon name="pin" />{l.village}</div>
        <div className="meta">
          <div className="specs">
            {l.type === 'tanah' ? (
              <span><Icon name="area" />{(l.landM2 ?? 0) / 100} are</span>
            ) : (
              <>
                <span><Icon name="bed" />{l.beds ?? '-'} KT</span>
                <span><Icon name="bath" />{l.baths ?? '-'} KM</span>
              </>
            )}
          </div>
          <div className="price">
            Rp {formatShort(p.value)} {p.unit && <small>{p.unit}</small>}
          </div>
        </div>
      </div>
    </Link>
  )
}
