import { LANG_META, SUPPORTED_LANGS, localizePath, stripLangPrefix } from '../i18n/config'
import { stripBase } from './basePath'
import { DICTIONARIES } from '../i18n/dictionaries'

const CANONICAL_ORIGIN = 'https://www.ferahla.com'

/**
 * Dinamik sayfa başlığı, meta description, canonical, hreflang ve Google SEO JSON-LD şeması yönetimi.
 */
export function setPageSeo({ title, description, jsonLd }) {
  if (title) document.title = title

  const setMeta = (selector, attr, value) => {
    if (!value) return
    let el = document.querySelector(selector)
    if (!el) {
      el = document.createElement('meta')
      if (selector.includes('property=')) el.setAttribute('property', selector.match(/property="([^"]+)"/)[1])
      else el.setAttribute('name', selector.match(/name="([^"]+)"/)[1])
      document.head.appendChild(el)
    }
    el.setAttribute(attr, value)
  }

  const { lang, path } = stripLangPrefix(stripBase(window.location.pathname))
  const canonicalUrl = `${CANONICAL_ORIGIN}${localizePath(path, lang)}`

  setMeta('meta[name="description"]', 'content', description)
  setMeta('meta[property="og:title"]', 'content', title)
  setMeta('meta[property="og:description"]', 'content', description)
  setMeta('meta[property="og:url"]', 'content', canonicalUrl)
  setMeta('meta[property="og:locale"]', 'content', LANG_META[lang]?.ogLocale || 'tr_TR')

  let canonical = document.querySelector('link[rel="canonical"]')
  if (!canonical) {
    canonical = document.createElement('link')
    canonical.setAttribute('rel', 'canonical')
    document.head.appendChild(canonical)
  }
  canonical.setAttribute('href', canonicalUrl)

  // Manage hreflang alternates (skip /admin)
  document.querySelectorAll('link[data-ferahla-hreflang]').forEach((node) => node.remove())
  if (path !== '/admin') {
    for (const code of SUPPORTED_LANGS) {
      const link = document.createElement('link')
      link.setAttribute('rel', 'alternate')
      link.setAttribute('hreflang', code)
      link.setAttribute('href', `${CANONICAL_ORIGIN}${localizePath(path, code)}`)
      link.setAttribute('data-ferahla-hreflang', code)
      document.head.appendChild(link)
    }
    const xdef = document.createElement('link')
    xdef.setAttribute('rel', 'alternate')
    xdef.setAttribute('hreflang', 'x-default')
    xdef.setAttribute('href', `${CANONICAL_ORIGIN}${localizePath(path, 'tr')}`)
    xdef.setAttribute('data-ferahla-hreflang', 'x-default')
    document.head.appendChild(xdef)
  }

  const scriptId = 'ferahla-json-ld'
  let script = document.getElementById(scriptId)
  if (!jsonLd) {
    script?.remove()
    return
  }
  if (!script) {
    script = document.createElement('script')
    script.id = scriptId
    script.type = 'application/ld+json'
    document.head.appendChild(script)
  }
  script.textContent = JSON.stringify(jsonLd)
}

export function buildHomeJsonLd(lang = 'tr') {
  const origin = window.location.origin
  const meta = LANG_META[lang] || LANG_META.tr
  const dict = DICTIONARIES[lang] || DICTIONARIES.tr
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: 'Ferahla.',
        url: origin,
        email: 'e.asena@ferahla.com',
        telephone: '+90-216-335-21-93',
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Koşuyolu Mah. İsmail Paşa Sok. No: 76',
          addressLocality: 'Kadıköy',
          addressRegion: 'İstanbul',
          addressCountry: 'TR',
        },
        parentOrganization: {
          '@type': 'Organization',
          name: 'eva',
          url: 'https://eva.ist',
          telephone: '+90-216-335-21-93',
        },
        description: dict.seo.orgDesc,
      },
      {
        '@type': 'WebSite',
        name: 'Ferahla.',
        url: origin,
        inLanguage: meta.intlLocale,
      },
    ],
  }
}

export function buildRetreatJsonLd(retreat, reviews = []) {
  const origin = window.location.origin
  const image = retreat.cover_url?.startsWith('http') ? retreat.cover_url : `${origin}${retreat.cover_url}`
  const end = new Date(`${retreat.start_date}T00:00:00Z`)
  end.setUTCDate(end.getUTCDate() + Math.max(0, (retreat.duration_days || 1) - 1))
  const isOnline = retreat.region === 'Online'
  const hostUrl = retreat.host?.slug ? `${CANONICAL_ORIGIN}/egitmen/${retreat.host.slug}` : CANONICAL_ORIGIN
  const organizer = retreat.host
    ? {
        '@type': 'Person',
        name: retreat.host.name,
        jobTitle: retreat.host.title,
        url: hostUrl,
      }
    : {
        '@type': 'Organization',
        name: 'Ferahla.',
        url: CANONICAL_ORIGIN,
      }
  const performer = retreat.host
    ? {
        '@type': 'Person',
        name: retreat.host.name,
        url: hostUrl,
      }
    : {
        '@type': 'Organization',
        name: 'Ferahla.',
        url: CANONICAL_ORIGIN,
      }
  const validFrom = retreat.created_at
    ? new Date(retreat.created_at).toISOString()
    : `${retreat.start_date}T00:00:00.000Z`

  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: retreat.title,
    description: retreat.summary || retreat.description,
    image: [image],
    startDate: retreat.start_date,
    endDate: end.toISOString().slice(0, 10),
    eventAttendanceMode: isOnline
      ? 'https://schema.org/OnlineEventAttendanceMode'
      : 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    location: isOnline
      ? {
          '@type': 'VirtualLocation',
          url: window.location.href,
        }
      : {
          '@type': 'Place',
          name: retreat.location || retreat.region,
          address: {
            '@type': 'PostalAddress',
            addressRegion: retreat.region,
            addressCountry: 'TR',
          },
        },
    organizer,
    performer,
    offers: {
      '@type': 'Offer',
      price: retreat.price_shared ?? 0,
      priceCurrency: 'TRY',
      validFrom,
      availability:
        (retreat.spots_left ?? 1) > 0 ? 'https://schema.org/InStock' : 'https://schema.org/SoldOut',
      url: window.location.href,
    },
    ...(retreat.rating
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: retreat.rating,
            reviewCount: Math.max(retreat.review_count || 0, reviews.length, 1),
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
    ...(reviews.length > 0
      ? {
          review: reviews.slice(0, 5).map((rv) => ({
            '@type': 'Review',
            author: { '@type': 'Person', name: rv.author_name },
            reviewRating: { '@type': 'Rating', ratingValue: rv.rating, bestRating: 5, worstRating: 1 },
            reviewBody: rv.comment,
            datePublished: (rv.created_at || '').slice(0, 10),
          })),
        }
      : {}),
  }
}

export function buildHostJsonLd(host) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: host.name,
    jobTitle: host.title,
    description: host.bio,
    address: host.city ? { '@type': 'PostalAddress', addressLocality: host.city, addressCountry: 'TR' } : undefined,
    knowsAbout: host.specialties || [],
  }
}
