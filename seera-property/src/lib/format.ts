/** Short price label: "65 jt" or "9,8 M". */
export function formatShort(n: number): string {
  if (n >= 1e9) return (n / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' M'
  return Math.round(n / 1e6).toLocaleString('id-ID') + ' jt'
}

/** Full price label: "Rp 65.000.000". */
export function formatFull(n: number): string {
  return 'Rp ' + n.toLocaleString('id-ID')
}
