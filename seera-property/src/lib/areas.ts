export const AREAS: { name: string; code: string }[] = [
  { name: 'Canggu', code: 'CG' },
  { name: 'Pererenan', code: 'PR' },
  { name: 'Seminyak', code: 'SM' },
  { name: 'Ubud', code: 'UB' },
  { name: 'Uluwatu', code: 'UL' },
  { name: 'Jimbaran', code: 'JB' },
  { name: 'Sanur', code: 'SN' },
  { name: 'Tabanan', code: 'TB' },
  { name: 'Lainnya', code: 'XX' },
]

export function areaCode(area: string): string {
  return AREAS.find((a) => a.name.toLowerCase() === area.trim().toLowerCase())?.code ?? 'XX'
}

/** Next free listing code for an area, e.g. "SR-CG03". */
export function nextCode(area: string, existing: string[]): string {
  const prefix = `SR-${areaCode(area)}`
  const used = existing
    .filter((c) => c.startsWith(prefix))
    .map((c) => Number(c.slice(prefix.length)))
    .filter(Number.isFinite)
  const n = (used.length ? Math.max(...used) : 0) + 1
  return prefix + String(n).padStart(2, '0')
}
