import { getRepo } from '@/lib/repo'

export const dynamic = 'force-dynamic'

/** Pinged daily so the free Supabase project never pauses for inactivity. */
export async function GET() {
  await getRepo().areaCounts()
  return Response.json({ ok: true })
}
