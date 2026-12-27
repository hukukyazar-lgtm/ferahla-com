import { LANG_META } from '../i18n/config'

const tlFormatters = Object.fromEntries(
  Object.entries(LANG_META).map(([k, v]) => [k, new Intl.NumberFormat(v.intlLocale, { maximumFractionDigits: 0 })]),
)
const dateFmts = Object.fromEntries(
  Object.entries(LANG_META).map(([k, v]) => [k, new Intl.DateTimeFormat(v.intlLocale, { day: 'numeric', month: 'long', timeZone: 'UTC' })]),
)
const dateFmtYears = Object.fromEntries(
  Object.entries(LANG_META).map(([k, v]) => [k, new Intl.DateTimeFormat(v.intlLocale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })]),
)

/** 14500 -> "14.500 ₺" (tr/de), "14,500 ₺" (en), "14 500 ₺" (ru). Strictly TRY, no currency conversion. */
export const formatTL = (n, lang = 'tr') => {
  const fmt = tlFormatters[lang] || tlFormatters.tr
  return `${fmt.format(Math.round(Number(n) || 0))} ₺`
}

const parse = (iso) => new Date(`${iso}T00:00:00Z`)

export const endDate = (iso, days) => {
  const d = parse(iso)
  d.setUTCDate(d.getUTCDate() + Math.max(0, days - 1))
  return d
}

/** "18 – 21 Mart 2027" / "18 – 21 March 2027" */
export function formatDateRange(iso, days, lang = 'tr') {
  if (!iso) return ''
  const s = parse(iso)
  const e = endDate(iso, days)
  const dFmt = dateFmts[lang] || dateFmts.tr
  const yFmt = dateFmtYears[lang] || dateFmtYears.tr
  if (s.getUTCMonth() === e.getUTCMonth() && s.getUTCFullYear() === e.getUTCFullYear()) {
    return `${s.getUTCDate()} – ${yFmt.format(e)}`
  }
  return `${dFmt.format(s)} – ${yFmt.format(e)}`
}

export function nightsLabel(days, lang = 'tr', region = '') {
  if (region === 'Online') {
    if (lang === 'en') return `${days} days · Online`
    if (lang === 'de') return `${days} Tage · Online`
    if (lang === 'ru') return `${days} дн. · Онлайн`
    return `${days} gün · Online`
  }
  const nights = Math.max(days - 1, 1)
  if (lang === 'en') return `${days} days / ${nights} nights`
  if (lang === 'de') return `${days} Tage / ${nights} Nächte`
  if (lang === 'ru') return `${days} дн. / ${nights} ноч.`
  return `${days} gün / ${nights} gece`
}

export function daysOnlyLabel(days, lang = 'tr') {
  if (lang === 'en') return `${days} days`
  if (lang === 'de') return `${days} Tage`
  if (lang === 'ru') return `${days} дн.`
  return `${days} gün`
}

export const initials = (name = '') =>
  name
    .replace(/^Dr\.\s*/, '')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
