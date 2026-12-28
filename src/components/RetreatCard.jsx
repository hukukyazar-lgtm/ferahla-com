import { CalendarDays, MapPin, Star, Clock, Heart } from 'lucide-react'
import { Link } from '../lib/router'
import { daysOnlyLabel, formatDateRange, formatTL } from '../lib/format'
import { useFavorites } from '../lib/favoritesContext'
import { useI18n } from '../i18n/i18nContextObj'

export default function RetreatCard({ retreat, priority = false }) {
  const { isFavorite, toggleFavorite } = useFavorites()
  const { lang, t, tTheme, tRegion, tRetreat } = useI18n()
  const r = tRetreat(retreat)
  const fav = isFavorite(r.slug)
  const low = r.spots_left > 0 && r.spots_left <= 5

  return (
    <article className="group card relative flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="relative aspect-[4/3] overflow-hidden bg-line">
        <img
          src={r.cover_url}
          alt={r.displayTitle}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          width="800"
          height="600"
          className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-card/95 px-3 py-1 text-xs font-semibold text-brand shadow-sm backdrop-blur">
          {tTheme(r.theme)}
        </span>
        <div className="absolute right-3 top-3 z-10 flex items-center gap-1.5">
          {low && (
            <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-white shadow-sm">
              {t.card.lastSpots(r.spots_left)}
            </span>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              toggleFavorite(r.slug)
            }}
            aria-pressed={fav}
            aria-label={fav ? t.card.favRemove(r.displayTitle) : t.card.favAdd(r.displayTitle)}
            className={`inline-flex size-8 items-center justify-center rounded-full shadow-sm backdrop-blur transition-colors cursor-pointer ${
              fav ? 'bg-accent text-white' : 'bg-card/90 text-ink hover:bg-card hover:text-accent'
            }`}
          >
            <Heart className={`size-4 ${fav ? 'fill-current' : ''}`} aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-muted">
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5" aria-hidden="true" />
            {tRegion(r.region)}
          </span>
          {r.rating && (
            <span className="inline-flex items-center gap-1 font-semibold text-ink">
              <Star className="size-3.5 fill-accent text-accent" aria-hidden="true" />
              {r.rating.toFixed(1)}
              <span className="font-normal text-muted">({r.review_count})</span>
            </span>
          )}
        </div>
        <h3 className="mt-2 text-lg font-semibold leading-snug">
          <Link to={`/inziva/${r.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {r.displayTitle}
          </Link>
        </h3>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
          <span className="inline-flex items-center gap-1">
            <CalendarDays className="size-3.5" aria-hidden="true" />
            {formatDateRange(r.start_date, r.duration_days, lang)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" aria-hidden="true" />
            {daysOnlyLabel(r.duration_days, lang)}
          </span>
        </div>
        <div className="mt-auto flex items-end justify-between pt-5">
          <p className="text-xs text-muted">
            {t.card.perPerson}
            {r.price_shared > 0 ? (
              <span className="block text-xl font-bold text-ink">{formatTL(r.price_shared, lang)}</span>
            ) : (
              <span className="block text-sm font-semibold text-ink line-clamp-2">{r.price_note || formatTL(r.price_shared, lang)}</span>
            )}
          </p>
          <span className="text-sm font-semibold text-brand transition-transform group-hover:translate-x-0.5">
            {t.card.inspect}
          </span>
        </div>
      </div>
    </article>
  )
}
