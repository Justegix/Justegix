import Link from 'next/link'

export function Logo() {
  return (
    <Link href="/" className="logo" aria-label="Seera Property beranda">
      <div className="logo-mark">S</div>
      <div className="logo-text">
        Seera<small>PROPERTY · BALI</small>
      </div>
    </Link>
  )
}
