import { useEffect, useMemo, useState } from 'react'
import { CalendarDays, MapPin, Clock, ArrowRight } from 'lucide-react'
import { Link } from '../lib/router'
import { THEMES } from '../data/fallbackRetreats'
import { formatDateRange, formatTL, nightsLabel } from '../lib/format'
import { setPageSeo } from '../lib/seo'
import { useI18n } from '../i18n/i18nContextObj'

export default function Calendar({ retreats, loading }) {
  const { lang, meta, t, tTheme, tRegion, tRetreat } = useI18n()
  const [theme, setTheme] = useState('')

  useEffect(() => {
    setPageSeo({
      title: t.seo.calendarTitle,
      description: t.seo.calendarDesc,
    })
  }, [lang, t.seo.calendarTitle, t.seo.calendarDesc])

  const intlLocale = meta.intlLocale
  const tbdText = t.calendar.tbd

  const monthFmt = useMemo(
    () => new Intl.DateTimeFormat(intlLocale, { month: 'long', year: 'numeric', timeZone: 'UTC' }),
    [intlLocale],
  )

  const grouped = useMemo(() => {
    const filtered = retreats
      .filter((r) => !theme || r.theme === theme)
      .sort((a, b) => a.start_date.localeCompare(b.start_date))
      .map((r) => tRetreat(r))

    const map = new Map()
    for (const r of filtered) {
      const ym = (r.start_date || '').slice(0, 7)
      if (!map.has(ym)) map.set(ym, [])
      map.get(ym).push(r)
    }
    return [...map.entries()].map(([ym, items]) => {
      const raw = ym.length === 7 ? monthFmt.format(new Date(`${ym}-01T00:00:00Z`)) : tbdText
      const label = ym.length === 7 ? raw.charAt(0).toLocaleUpperCase(intlLocale) + raw.slice(1) : raw
      return { ym, label, items }
    })
  }, [retreats, theme, monthFmt, intlLocale, tbdText, tRetreat])

  return (
    <div className="container-x pb-16 pt-10">
      <header className="flex flex-col gap-2">
        <p className="eyebrow">{t.calendar.eyebrow}</p>
        <h1 className="text-3xl font-bold sm:text-4xl">{t.calendar.title}</h1>
        <p className="text-sm text-muted">{t.calendar.subtitle}</p>
      </header>

      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label={t.calendar.filterAria}>
        <button
          type="button"
          onClick={() => setTheme('')}
          className={`btn py-2 text-xs ${theme === '' ? 'btn-primary' : 'btn-outline'}`}
        >
          {t.calendar.all(retreats.length)}
        </button>
        {THEMES.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTheme((cur) => (cur === item ? '' : item))}
            className={`btn py-2 text-xs ${theme === item ? 'btn-primary' : 'btn-outline'}`}
          >
            {tTheme(item)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="mt-8 space-y-4">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="card h-28 animate-pulse bg-line/40" />)}
        </div>
      ) : grouped.length === 0 ? (
        <div className="card mt-8 p-12 text-center text-sm text-muted">
          {t.calendar.empty}
        </div>
      ) : (
        <div className="mt-10 space-y-10">
          {grouped.map((g) => (
            <section key={g.ym} aria-labelledby={`month-${g.ym}`}>
              <div className="flex items-center gap-3 border-b border-line pb-3">
                <CalendarDays className="size-5 text-accent" aria-hidden="true" />
                <h2 id={`month-${g.ym}`} className="text-xl font-bold">{g.label}</h2>
                <span className="chip">{t.calendar.campCount(g.items.length)}</span>
              </div>
              <div className="mt-4 grid gap-4">
                {g.items.map((r) => (
                  <Link
                    key={r.slug}
                    to={`/inziva/${r.slug}`}
                    className="card group flex flex-col gap-4 p-4 transition-all hover:border-brand/40 hover:shadow-lift sm:flex-row sm:items-center"
                  >
                    <img src={r.cover_url} alt={r.displayTitle} loading="lazy" className="h-28 w-full shrink-0 rounded-xl object-cover sm:h-24 sm:w-36" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="rounded-full bg-brand-soft px-2.5 py-0.5 font-semibold text-brand">{tTheme(r.theme)}</span>
                        <span className="inline-flex items-center gap-1 text-muted"><MapPin className="size-3.5" /> {tRegion(r.region)}</span>
                        {r.spots_left > 0 && r.spots_left <= 5 && (
                          <span className="rounded-full bg-accent px-2.5 py-0.5 font-semibold text-white">{t.card.lastSpots(r.spots_left)}</span>
                        )}
                      </div>
                      <h3 className="mt-1.5 text-base font-semibold text-ink group-hover:text-brand">{r.displayTitle}</h3>
                      <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                        <span className="inline-flex items-center gap-1"><CalendarDays className="size-3.5" /> {formatDateRange(r.start_date, r.duration_days, lang)}</span>
                        <span className="inline-flex items-center gap-1"><Clock className="size-3.5" /> {nightsLabel(r.duration_days, lang, r.region)}</span>
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-4 border-t border-line pt-3 sm:border-0 sm:pt-0 sm:text-right">
                      <div>
                        <span className="block text-xs text-muted">{t.card.perPerson}</span>
                        <span className="text-lg font-bold text-ink">{formatTL(r.price_shared, lang)}</span>
                      </div>
                      <span className="btn btn-outline py-2 text-xs group-hover:border-brand group-hover:text-brand">
                        {t.calendar.inspect} <ArrowRight className="size-3.5" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
