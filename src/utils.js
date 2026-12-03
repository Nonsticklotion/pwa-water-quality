export const fmt = (v) => (v == null ? '' : String(+v.toFixed(2)))

export const isBad = (p, v) =>
  v != null && ((p.min != null && v < p.min) || (p.max != null && v > p.max))

export const stdText = (p) =>
  p.min != null && p.max != null ? `${p.min} – ${p.max}`
  : p.max != null ? `ไม่เกิน ${p.max}`
  : p.min != null ? `ไม่น้อยกว่า ${p.min}`
  : '–'

export const dShort = (d) => d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' })
export const dLong = (d) => d.toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' })
export const dDay = (d) => d.toLocaleDateString('th-TH', { weekday: 'long' })
