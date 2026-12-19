'use client'
import dynamic from 'next/dynamic'

const loading = () => <div style={{ width: '100%', height: '100%', background: 'var(--gold-soft)' }} />

/** Leaflet needs `window`, so maps load only in the browser. */
export const ListingsMap = dynamic(() => import('./ListingsMap'), { ssr: false, loading })
export const AreaMap = dynamic(() => import('./AreaMap'), { ssr: false, loading })
export const LocationPicker = dynamic(() => import('./admin/LocationPicker'), { ssr: false, loading })
