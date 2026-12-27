export const SUPPORTED_LANGS = ['tr', 'en', 'de', 'ru']
export const NON_DEFAULT_LANGS = ['en', 'de', 'ru']

export const LANG_META = {
  tr: {
    code: 'tr',
    label: 'TR',
    name: 'Türkçe',
    htmlLang: 'tr',
    ogLocale: 'tr_TR',
    intlLocale: 'tr-TR',
  },
  en: {
    code: 'en',
    label: 'EN',
    name: 'English',
    htmlLang: 'en',
    ogLocale: 'en_GB',
    intlLocale: 'en-GB',
  },
  de: {
    code: 'de',
    label: 'DE',
    name: 'Deutsch',
    htmlLang: 'de',
    ogLocale: 'de_DE',
    intlLocale: 'de-DE',
  },
  ru: {
    code: 'ru',
    label: 'RU',
    name: 'Русский',
    htmlLang: 'ru',
    ogLocale: 'ru_RU',
    intlLocale: 'ru-RU',
  },
}

const PREFIX_RE = /^\/(en|de|ru)(?=\/|$)(\/.*)?$/

/**
 * Strips an optional `/en`, `/de`, or `/ru` path prefix.
 * Preserves routes like `/egitmen` or `/egitmen-ol` because of the `(?=\/|$)` boundary.
 */
export function stripLangPrefix(pathname) {
  const raw = pathname || '/'
  const match = raw.match(PREFIX_RE)
  if (!match) {
    return { lang: 'tr', path: raw.replace(/\/+$/, '') || '/' }
  }
  const rest = (match[2] || '/').replace(/\/+$/, '') || '/'
  return { lang: match[1], path: rest }
}

/**
 * Applies the requested language prefix to an internal route path while preserving query/hash.
 * Leaves external URLs, anchors, and `/admin` untouched.
 */
export function localizePath(to, lang = 'tr') {
  if (!to || /^(?:https?:|mailto:|tel:|#)/i.test(to)) return to
  const safeLang = SUPPORTED_LANGS.includes(lang) ? lang : 'tr'
  const match = to.match(/^([^?#]*)(.*)$/)
  const rawPath = (match?.[1] || '/').startsWith('/') ? (match?.[1] || '/') : `/${match?.[1] || ''}`
  const suffix = match?.[2] || ''
  const { path: cleanPath } = stripLangPrefix(rawPath)

  if (cleanPath === '/admin' || safeLang === 'tr') {
    return `${cleanPath}${suffix}`
  }
  if (cleanPath === '/') {
    return `/${safeLang}${suffix}`
  }
  return `/${safeLang}${cleanPath}${suffix}`
}
