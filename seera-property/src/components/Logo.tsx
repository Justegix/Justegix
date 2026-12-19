/* eslint-disable @next/next/no-img-element */
import Link from 'next/link'

export function Logo() {
  return (
    <Link href="/" className="logo" aria-label="Seera Property beranda">
      <img className="logo-mark" src="/logo.png" alt="" width={185} height={245} />
      <div className="logo-text">
        Seera<small>PROPERTY · BALI</small>
      </div>
    </Link>
  )
}
