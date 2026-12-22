const tl = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 })

/** 14500 -> "14.500 ₺" */
export const formatTL = (n) => `${tl.format(Math.round(Number(n) || 0))} ₺`

const dateFmt = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', timeZone: 'UTC' })
const dateFmtYear = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

const parse = (iso) => new Date(`${iso}T00:00:00Z`)

export const endDate = (iso, days) => {
  const d = parse(iso)
  d.setUTCDate(d.getUTCDate() + Math.max(0, days - 1))
  return d
}

/** "18 – 21 Mart 2027" */
export function formatDateRange(iso, days) {
  const s = parse(iso)
  const e = endDate(iso, days)
  if (s.getUTCMonth() === e.getUTCMonth()) {
    return `${s.getUTCDate()} – ${dateFmtYear.format(e)}`
  }
  return `${dateFmt.format(s)} – ${dateFmtYear.format(e)}`
}

export const nightsLabel = (days) => `${days} gün / ${Math.max(days - 1, 1)} gece`

export const initials = (name = '') =>
  name
    .replace(/^Dr\.\s*/, '')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
