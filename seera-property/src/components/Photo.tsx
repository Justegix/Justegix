/* eslint-disable @next/next/no-img-element */
/** Plain <img> (photos come from Supabase Storage; no Next image optimisation on the free Cloudflare plan). */
export function Photo({ src, alt = '' }: { src?: string; alt?: string }) {
  if (!src) return null
  return <img src={src} alt={alt} loading="lazy" />
}
