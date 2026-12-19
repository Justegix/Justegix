import Link from 'next/link'
import { waLink, GENERIC_MESSAGE } from '@/lib/whatsapp'
import { Icon } from './Icon'
import { Logo } from './Logo'

export function Header({ whatsapp }: { whatsapp: string }) {
  return (
    <header className="top">
      <div className="wrap">
        <Logo />
        <nav className="main">
          <Link href="/listings?type=sewa">Sewa</Link>
          <Link href="/listings?type=jual">Dijual</Link>
          <Link href="/listings?type=tanah">Tanah</Link>
          <Link href="/listings">Semua Listing</Link>
        </nav>
        <a className="btn btn-gold" href={waLink(whatsapp, GENERIC_MESSAGE)} target="_blank" rel="noopener">
          <Icon name="wa" /> <span className="hide-sm">Hubungi Kami</span>
        </a>
      </div>
    </header>
  )
}
