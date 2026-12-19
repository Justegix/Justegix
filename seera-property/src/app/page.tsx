import Link from 'next/link'
import { FeaturedByArea } from '@/components/FeaturedByArea'
import { Footer } from '@/components/Footer'
import { HeroSearch } from '@/components/HeroSearch'
import { Photo } from '@/components/Photo'
import { config } from '@/lib/config'
import { getRepo } from '@/lib/repo'

export const dynamic = 'force-dynamic'

const FEATURED_AREAS = ['Canggu', 'Ubud', 'Seminyak', 'Uluwatu']

export default async function Home() {
  const repo = getRepo()
  const [counts, all] = await Promise.all([repo.areaCounts(), repo.list({ sort: 'new' })])
  const byArea = Object.fromEntries(await Promise.all(FEATURED_AREAS.map(async (a) => [a, await repo.featured(a, 3)])))
  const areas = Object.keys(counts).sort()
  const heroPhoto = all.find((l) => l.featured && l.photos[0])?.photos[0] ?? all.find((l) => l.photos[0])?.photos[0]
  const areaPhoto = (a: string) => byArea[a]?.[0]?.photos[0]

  return (
    <main>
      <section className="hero">
        <div className="hero-bg" style={heroPhoto ? { backgroundImage: `url('${heroPhoto}')` } : undefined} />
        <div className="wrap">
          <div className="eyebrow" style={{ color: 'var(--gold-2)' }}>Villa pilihan di Bali</div>
          <h1>Temukan villa impian Anda di Pulau Dewata</h1>
          <p>Koleksi villa untuk disewa dan dijual, dari Canggu hingga Ubud. Hubungi kami langsung untuk survei lokasi.</p>
          <HeroSearch areas={areas} />
        </div>
      </section>

      <section className="block">
        <div className="wrap">
          <div className="head-row">
            <div>
              <div className="eyebrow">Listing Unggulan</div>
              <h2 className="title">Pilihan terbaik minggu ini</h2>
              <p className="sub">Beberapa villa favorit dari area paling dicari di Bali.</p>
            </div>
          </div>
          <FeaturedByArea byArea={byArea} />
          <div style={{ textAlign: 'center', marginTop: 36 }}>
            <Link className="btn btn-line" href="/listings">Lihat semua listing</Link>
          </div>
        </div>
      </section>

      <section className="block" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="head-row">
            <div>
              <div className="eyebrow">Jelajahi Area</div>
              <h2 className="title">Setiap sudut Bali punya ceritanya</h2>
            </div>
          </div>
          <div className="areas">
            {FEATURED_AREAS.map((a) => (
              <Link key={a} className="area" href={`/listings?area=${a}`}>
                <Photo src={areaPhoto(a)} alt={a} />
                <div><b>{a}</b><span>{counts[a] ?? 0} listing</span></div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="block why">
        <div className="wrap">
          <div className="eyebrow">Kenapa Seera</div>
          <h2 className="title">Cara kami bekerja</h2>
          <p className="sub">Sederhana, langsung, dan menjaga privasi pemilik villa.</p>
          <div className="why-grid">
            <div className="why-item"><div className="n">01</div><h4>Pilih villa</h4><p>Jelajahi listing dan perkiraan lokasinya di peta Bali.</p></div>
            <div className="why-item"><div className="n">02</div><h4>Chat via WhatsApp</h4><p>Tanyakan ketersediaan, harga, dan detail langsung kepada kami.</p></div>
            <div className="why-item"><div className="n">03</div><h4>Survei bersama</h4><p>Lokasi persis kami berikan dan kami dampingi saat survei.</p></div>
          </div>
        </div>
      </section>
      <Footer whatsapp={config.whatsapp} />
    </main>
  )
}
