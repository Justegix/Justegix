import { ListingsExplorer } from '@/components/ListingsExplorer'
import { parseFilters } from '@/lib/filters'
import { getRepo } from '@/lib/repo'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Semua Listing — Seera Property' }

export default async function ListingsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams
  const repo = getRepo()
  const [listings, counts] = await Promise.all([repo.list(parseFilters(sp)), repo.areaCounts()])
  const one = (k: string) => (Array.isArray(sp[k]) ? sp[k]![0] : (sp[k] as string | undefined)) ?? ''
  return (
    <ListingsExplorer
      listings={listings}
      areas={Object.keys(counts).sort()}
      current={{ type: one('type'), area: one('area'), beds: one('beds'), price: one('price'), sort: one('sort') || 'new' }}
    />
  )
}
