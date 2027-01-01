import { useMemo } from 'react'
import { LANG_META } from './config'
import { DICTIONARIES } from './dictionaries'
import {
  AMENITY_LABELS,
  BUDGET_LABELS,
  COMMON_FIELDS,
  DURATION_LABELS,
  REGION_GUIDES_I18N,
  REGION_INFO,
  REGION_LABELS,
  THEME_DESCS,
  THEME_LABELS,
} from './taxonomies'
import { GUIDE_SHOWCASE_I18N, RETREAT_SHOWCASE_I18N } from './retreatShowcaseI18n'
import { I18nContext } from './i18nContextObj'

export function I18nProvider({ lang = 'tr', setLang, children }) {
  const value = useMemo(() => {
    const safeLang = DICTIONARIES[lang] ? lang : 'tr'
    const meta = LANG_META[safeLang]
    const t = DICTIONARIES[safeLang]
    const common = COMMON_FIELDS[safeLang] || {}

    return {
      lang: safeLang,
      setLang,
      meta,
      t,
      tTheme: (theme) => THEME_LABELS[safeLang]?.[theme] || theme,
      tThemeDesc: (theme) => THEME_DESCS[safeLang]?.[theme] || '',
      tRegion: (region) => REGION_LABELS[safeLang]?.[region] || region,
      tRegionInfo: (region) => REGION_INFO[safeLang]?.[region] || '',
      tRegionGuide: (region) => REGION_GUIDES_I18N[safeLang]?.[region] || null,
      tDuration: (id, fallback) => DURATION_LABELS[safeLang]?.[id] || fallback || id,
      tBudget: (id, fallback) => BUDGET_LABELS[safeLang]?.[id] || fallback || id,
      tAmenity: (amenity) => AMENITY_LABELS[safeLang]?.[amenity] || amenity,
      tField: (text) => (safeLang === 'tr' ? text : common[text] || text),
      tRetreat: (r) => {
        if (!r) return r
        if (safeLang === 'tr') {
          return {
            ...r,
            displayTitle: r.title,
            displaySummary: r.summary,
            hasTitleTranslation: true,
            hasBodyTranslation: true,
          }
        }
        const dbTrn = r.translations?.[safeLang] || {}
        const staticTrn = RETREAT_SHOWCASE_I18N[r.slug]?.[safeLang] || {}
        const trn = { ...staticTrn, ...dbTrn }
        const hostTrn = r.host?.translations?.[safeLang] || {}
        const hasBody = Boolean(trn.description)
        return {
          ...r,
          displayTitle: trn.title || r.title,
          displaySummary: trn.summary || r.summary,
          location: trn.location || r.location,
          description: trn.description || r.description,
          price_note: trn.price_note || r.price_note,
          includes: Array.isArray(trn.includes) && trn.includes.length > 0 ? trn.includes : r.includes,
          excludes: Array.isArray(trn.excludes) && trn.excludes.length > 0 ? trn.excludes : r.excludes,
          program: Array.isArray(trn.program) && trn.program.length > 0 ? trn.program : r.program,
          host: r.host
            ? {
                ...r.host,
                title: hostTrn.title || r.host.title,
                city: hostTrn.city || r.host.city,
                bio: hostTrn.bio || r.host.bio,
                specialties:
                  Array.isArray(hostTrn.specialties) && hostTrn.specialties.length > 0
                    ? hostTrn.specialties
                    : r.host.specialties,
                certifications:
                  Array.isArray(hostTrn.certifications) && hostTrn.certifications.length > 0
                    ? hostTrn.certifications
                    : r.host.certifications,
                hasTranslation: Boolean(hostTrn.bio || hostTrn.title),
              }
            : r.host,
          hasTitleTranslation: Boolean(trn.title),
          hasBodyTranslation: hasBody,
        }
      },
      tGuide: (g) => {
        if (!g) return g
        if (safeLang === 'tr') {
          return {
            ...g,
            displayTitle: g.title,
            displayCategory: g.category,
            displayExcerpt: g.excerpt,
          }
        }
        const trn = GUIDE_SHOWCASE_I18N[g.slug]?.[safeLang]
        return {
          ...g,
          displayTitle: trn?.title || g.title,
          displayCategory: trn?.category || g.category,
          displayExcerpt: trn?.excerpt || g.excerpt,
        }
      },
    }
  }, [lang, setLang])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
