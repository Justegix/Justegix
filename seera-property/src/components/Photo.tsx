'use client'
/* eslint-disable @next/next/no-img-element */
import { useState } from 'react'

/** Plain <img> (photos come from Supabase Storage). Hides itself if the image fails to load. */
export function Photo({ src, alt = '' }: { src?: string; alt?: string }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) return null
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />
}
