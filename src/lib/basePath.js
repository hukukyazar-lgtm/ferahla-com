const BASE = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '')

/**
 * `/images/...` gibi mutlak yolları `import.meta.env.BASE_URL` ile birleştirir.
 * Böylece uygulama hem `https://kullanici.github.io/ferahla-com/` hem de `https://ferahla.com/` altında sorunsuz çalışır.
 */
export function assetUrl(path) {
  if (!path) return path
  if (/^https?:\/\//i.test(path)) return path
  const clean = path.startsWith('/') ? path : `/${path}`
  return `${BASE}${clean}`
}

/** Uygulama içi yolu tam tarayıcı yoluna çevirir (BASE öneki ekler). */
export function withBase(to) {
  if (!to || /^https?:\/\//i.test(to)) return to
  const clean = to.startsWith('/') ? to : `/${to}`
  return `${BASE}${clean}` || '/'
}

/** Tarayıcı pathname'inden BASE önekini çıkarıp uygulama içi yolu döner. */
export function stripBase(pathname) {
  let p = pathname || '/'
  if (BASE && (p === BASE || p.startsWith(`${BASE}/`))) {
    p = p.slice(BASE.length) || '/'
  }
  return p.replace(/\/+$/, '') || '/'
}
