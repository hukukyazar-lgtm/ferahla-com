/**
 * Dinamik sayfa başlığı, meta description ve Google SEO JSON-LD şeması yönetimi.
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

  setMeta('meta[name="description"]', 'content', description)
  setMeta('meta[property="og:title"]', 'content', title)
  setMeta('meta[property="og:description"]', 'content', description)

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

export function buildHomeJsonLd() {
  const origin = window.location.origin
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: 'Ferahla.',
        url: origin,
        email: 'merhaba@ferahla.com',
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
        description: 'Türkiye’nin wellness, yoga kampı, nefes/detoks ve longevity inziva pazaryeri. Bir eva (eva.ist) kuruluşudur.',
      },
      {
        '@type': 'WebSite',
        name: 'Ferahla.',
        url: origin,
        inLanguage: 'tr-TR',
      },
    ],
  }
}

export function buildRetreatJsonLd(retreat, reviews = []) {
  const origin = window.location.origin
  const image = retreat.cover_url?.startsWith('http') ? retreat.cover_url : `${origin}${retreat.cover_url}`
  const end = new Date(`${retreat.start_date}T00:00:00Z`)
  end.setUTCDate(end.getUTCDate() + Math.max(0, (retreat.duration_days || 1) - 1))
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: retreat.title,
    description: retreat.summary || retreat.description,
    image: [image],
    startDate: retreat.start_date,
    endDate: end.toISOString().slice(0, 10),
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    location: {
      '@type': 'Place',
      name: retreat.location || retreat.region,
      address: {
        '@type': 'PostalAddress',
        addressRegion: retreat.region,
        addressCountry: 'TR',
      },
    },
    organizer: retreat.host
      ? {
          '@type': 'Person',
          name: retreat.host.name,
          jobTitle: retreat.host.title,
        }
      : { '@type': 'Organization', name: 'Ferahla.' },
    offers: {
      '@type': 'Offer',
      price: retreat.price_shared,
      priceCurrency: 'TRY',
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
