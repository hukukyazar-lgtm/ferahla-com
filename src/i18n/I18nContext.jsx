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
        const trn = RETREAT_SHOWCASE_I18N[r.slug]?.[safeLang]
        return {
          ...r,
          displayTitle: trn?.title || r.title,
          displaySummary: trn?.summary || r.summary,
          hasTitleTranslation: Boolean(trn?.title),
          hasBodyTranslation: false,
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
