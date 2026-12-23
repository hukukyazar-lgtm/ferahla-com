import { useMemo, useRef } from 'react'
import { SlidersHorizontal, X, SearchX, Search, Heart, Scale } from 'lucide-react'
import RetreatCard from '../components/RetreatCard'
import CompareDialog from '../components/CompareDialog'
import { useRouter } from '../lib/routerContext'
import { useDialogLightDismiss } from '../lib/dialogFallback'
import { useFavorites } from '../lib/favoritesContext'
import { REGIONS, THEMES, DURATIONS, BUDGETS, AMENITIES } from '../data/fallbackRetreats'
import { REGION_GUIDES } from '../data/regionGuides'

const SORTS = [
  { id: 'recommended', label: 'Önerilen' },
  { id: 'price-asc', label: 'Fiyat (Artan)' },
  { id: 'price-desc', label: 'Fiyat (Azalan)' },
  { id: 'date', label: 'En Yakın Tarih' },
]

const EMPTY = { region: [], theme: [], duration: [], budget: [], amenity: [], month: [] }
const PARAM = { region: 'bolge', theme: 'tema', duration: 'sure', budget: 'butce', amenity: 'ozellik', month: 'ay' }

const monthFmt = new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const monthKey = (iso) => (iso ? iso.slice(0, 7) : '')
const monthLabel = (ym) => {
  if (!ym || ym.length < 7) return ym
  const label = monthFmt.format(new Date(`${ym}-01T00:00:00Z`))
  return label.charAt(0).toLocaleUpperCase('tr-TR') + label.slice(1)
}

function fromSearch(search) {
  const p = new URLSearchParams(search)
  const f = structuredClone(EMPTY)
  for (const [key, param] of Object.entries(PARAM)) f[key] = p.getAll(param).filter(Boolean)
  return {
    filters: f,
    sort: p.get('sirala') || 'recommended',
    query: p.get('q') || '',
    onlyFavs: p.get('favori') === '1',
  }
}

function toSearch(filters, sort, query, onlyFavs) {
  const p = new URLSearchParams()
  for (const [key, param] of Object.entries(PARAM)) filters[key].forEach((v) => p.append(param, v))
  if (sort !== 'recommended') p.set('sirala', sort)
  if (query && query.trim()) p.set('q', query.trim())
  if (onlyFavs) p.set('favori', '1')
  const s = p.toString()
  return s ? `?${s}` : ''
}

function FilterGroup({ title, name, options, selected, onToggle, counts, idPrefix }) {
  if (!options.length) return null
  return (
    <fieldset className="border-b border-line py-5 first:pt-0 last:border-0">
      <legend className="mb-3 text-sm font-semibold text-ink">{title}</legend>
      <ul className="space-y-2.5">
        {options.map((o) => {
          const value = o.id ?? o
          const label = o.label ?? o
          const id = `${idPrefix}f-${name}-${String(value).replace(/\W+/g, '-')}`
          return (
            <li key={value}>
              <label htmlFor={id} className="flex cursor-pointer items-center justify-between gap-3 text-sm text-muted hover:text-ink">
                <span className="flex items-center gap-2.5">
                  <input
                    id={id}
                    type="checkbox"
                    className="check"
                    checked={selected.includes(value)}
                    onChange={() => onToggle(name, value)}
                  />
                  {label}
                </span>
                {counts && <span className="text-xs tabular-nums text-muted/80">{counts[value] ?? 0}</span>}
              </label>
            </li>
          )
        })}
      </ul>
    </fieldset>
  )
}

function FilterPanel({ filters, monthOptions, onToggle, counts, idPrefix = '' }) {
  return (
    <div id={`${idPrefix}filter-panel`}>
      <FilterGroup title="Bölge" name="region" options={REGIONS} selected={filters.region} idPrefix={idPrefix} onToggle={onToggle} counts={counts.region} />
      <FilterGroup title="Tema" name="theme" options={THEMES} selected={filters.theme} idPrefix={idPrefix} onToggle={onToggle} counts={counts.theme} />
      <FilterGroup title="Ay / Tarih" name="month" options={monthOptions} selected={filters.month} idPrefix={idPrefix} onToggle={onToggle} counts={counts.month} />
      <FilterGroup title="Süre" name="duration" options={DURATIONS} selected={filters.duration} idPrefix={idPrefix} onToggle={onToggle} counts={counts.duration} />
      <FilterGroup title="Bütçe (kişi başı)" name="budget" options={BUDGETS} selected={filters.budget} idPrefix={idPrefix} onToggle={onToggle} counts={counts.budget} />
      <FilterGroup title="Beslenme & Konaklama" name="amenity" options={AMENITIES} selected={filters.amenity} idPrefix={idPrefix} onToggle={onToggle} counts={counts.amenity} />
    </div>
  )
}

function matchesQuery(r, query) {
  const q = query.trim().toLocaleLowerCase('tr-TR')
  if (!q) return true
  const haystack = [
    r.title,
    r.region,
    r.location,
    r.theme,
    r.summary,
    r.description,
    r.host?.name,
    ...(r.includes || []),
    ...(r.diets || []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLocaleLowerCase('tr-TR')
  return haystack.includes(q)
}

const matches = (r, f, query, onlyFavs, favSet) =>
  (!onlyFavs || favSet.has(r.slug)) &&
  matchesQuery(r, query) &&
  (!f.region.length || f.region.includes(r.region)) &&
  (!f.theme.length || f.theme.includes(r.theme)) &&
  (!f.month.length || f.month.includes(monthKey(r.start_date))) &&
  (!f.duration.length || DURATIONS.some((d) => f.duration.includes(d.id) && d.test(r.duration_days))) &&
  (!f.budget.length || BUDGETS.some((b) => f.budget.includes(b.id) && b.test(r.price_shared))) &&
  f.amenity.every((a) => r.diets.includes(a) || r.room_types.includes(a))

export default function Explore({ retreats, loading, search }) {
  const { navigate } = useRouter()
  const { favorites, toggleFavorite } = useFavorites()
  const favSet = useMemo(() => new Set(favorites), [favorites])
  const { filters, sort, query, onlyFavs } = useMemo(() => fromSearch(search), [search])
  const drawerRef = useRef(null)
  const compareRef = useRef(null)
  useDialogLightDismiss(drawerRef)

  const monthOptions = useMemo(() => {
    const keys = [...new Set(retreats.map((r) => monthKey(r.start_date)).filter(Boolean))].sort()
    return keys.map((id) => ({ id, label: monthLabel(id) }))
  }, [retreats])

  const update = (nextFilters, nextSort = sort, nextQuery = query, nextOnlyFavs = onlyFavs) => {
    navigate(`/inzivalar${toSearch(nextFilters, nextSort, nextQuery, nextOnlyFavs)}`, { replace: true })
  }

  const toggle = (key, value) => {
    const cur = filters[key]
    update({ ...filters, [key]: cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value] })
  }

  const clearAll = () => update(structuredClone(EMPTY), sort, '', false)

  const results = useMemo(() => {
    const list = retreats.filter((r) => matches(r, filters, query, onlyFavs, favSet))
    const sorters = {
      recommended: (a, b) => Number(b.is_featured) - Number(a.is_featured) || (b.rating ?? 0) - (a.rating ?? 0),
      'price-asc': (a, b) => a.price_shared - b.price_shared,
      'price-desc': (a, b) => b.price_shared - a.price_shared,
      date: (a, b) => a.start_date.localeCompare(b.start_date),
    }
    return list.sort(sorters[sort] || sorters.recommended)
  }, [retreats, filters, query, onlyFavs, favSet, sort])

  const favoriteRetreats = useMemo(() => retreats.filter((r) => favSet.has(r.slug)), [retreats, favSet])

  const counts = useMemo(() => {
    const c = {}
    const groups = {
      region: REGIONS,
      theme: THEMES,
      month: monthOptions.map((m) => m.id),
      duration: DURATIONS.map((d) => d.id),
      budget: BUDGETS.map((b) => b.id),
      amenity: AMENITIES,
    }
    for (const [key, opts] of Object.entries(groups)) {
      c[key] = {}
      for (const v of opts) {
        const f = { ...filters, [key]: key === 'amenity' ? [...new Set([...filters.amenity, v])] : [v] }
        c[key][v] = retreats.filter((r) => matches(r, f, query, onlyFavs, favSet)).length
      }
    }
    return c
  }, [retreats, filters, monthOptions, query, onlyFavs, favSet])

  const labelOf = (key, v) => {
    if (key === 'duration') return DURATIONS.find((d) => d.id === v)?.label
    if (key === 'budget') return BUDGETS.find((b) => b.id === v)?.label
    if (key === 'month') return monthLabel(v)
    return v
  }

  const active = Object.entries(filters).flatMap(([key, vals]) => vals.map((v) => ({ key, v, label: labelOf(key, v) })))
  const hasAnyFilter = active.length > 0 || Boolean(query.trim()) || onlyFavs
  const singleRegion = filters.region.length === 1 ? filters.region[0] : null
  const regionGuide = singleRegion ? REGION_GUIDES[singleRegion] : null

  return (
    <div className="container-x pb-8 pt-10">
      <header className="flex flex-col gap-2">
        <p className="eyebrow">Keşfet</p>
        <h1 className="text-3xl font-bold sm:text-4xl">
          {singleRegion ? `${singleRegion} inzivaları` : 'Türkiye’deki inzivalar'}
        </h1>
        <p className="text-sm text-muted">Yoga kampları, nefes & detoks, sessizlik ve longevity programlarını karşılaştır.</p>
      </header>

      {regionGuide && (
        <section aria-label={`${singleRegion} bölge rehberi`} className="card paper mt-5 grid gap-3 p-5 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <p className="eyebrow">{singleRegion} Rehberi</p>
            <p className="mt-1.5 text-sm leading-relaxed text-ink">{regionGuide.highlight}</p>
          </div>
          <div className="space-y-1.5 border-t border-line pt-3 text-xs text-muted sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
            <p><strong className="text-ink">En iyi dönem:</strong> {regionGuide.season}</p>
            <p><strong className="text-ink">Ulaşım:</strong> {regionGuide.access}</p>
          </div>
        </section>
      )}

      {/* Arama ve Favori / Karşılaştırma çubuğu */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <label htmlFor="explore-search" className="sr-only">İnziva, bölge veya özellik ara</label>
          <input
            id="explore-search"
            type="search"
            value={query}
            onChange={(e) => update(filters, sort, e.target.value, onlyFavs)}
            placeholder="Ara: buz banyosu, tekne, mağara otel, Kazdağları..."
            className="field rounded-full pl-10 pr-4"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            id="toggle-favorites-filter"
            aria-pressed={onlyFavs}
            onClick={() => update(filters, sort, query, !onlyFavs)}
            className={`btn ${onlyFavs ? 'btn-primary' : 'btn-outline'}`}
          >
            <Heart className={`size-4 ${onlyFavs ? 'fill-current' : favorites.length > 0 ? 'fill-accent text-accent' : ''}`} aria-hidden="true" />
            Favorilerim ({favorites.length})
          </button>
          {favoriteRetreats.length >= 2 && (
            <button
              type="button"
              id="open-compare-dialog"
              onClick={() => compareRef.current?.showModal()}
              className="btn btn-outline border-brand text-brand"
            >
              <Scale className="size-4" aria-hidden="true" />
              Karşılaştır ({Math.min(favoriteRetreats.length, 3)})
            </button>
          )}
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[264px_1fr]">
        {/* Masaüstü filtre paneli */}
        <aside className="hidden lg:block" aria-label="Filtreler">
          <div className="card sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold">Filtreler</h2>
              {hasAnyFilter && (
                <button type="button" onClick={clearAll} className="text-xs font-semibold text-accent hover:underline">
                  Temizle
                </button>
              )}
            </div>
            <FilterPanel filters={filters} monthOptions={monthOptions} onToggle={toggle} counts={counts} />
          </div>
        </aside>

        <section aria-labelledby="results-title">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p id="results-title" className="text-sm text-muted" aria-live="polite">
              <span className="font-semibold text-ink">{loading ? '…' : results.length}</span> inziva bulundu
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                id="open-filter-drawer"
                className="btn btn-outline lg:hidden"
                onClick={() => drawerRef.current?.showModal()}
              >
                <SlidersHorizontal className="size-4" aria-hidden="true" />
                Filtreler{active.length > 0 && ` (${active.length})`}
              </button>
              <label htmlFor="sort-select" className="sr-only">Sırala</label>
              <select
                id="sort-select"
                value={sort}
                onChange={(e) => update(filters, e.target.value, query, onlyFavs)}
                className="field w-auto cursor-pointer rounded-full py-2 pr-8"
              >
                {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </div>
          </div>

          {hasAnyFilter && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {onlyFavs && (
                <button
                  type="button"
                  onClick={() => update(filters, sort, query, false)}
                  className="chip border-accent/30 bg-accent-soft text-accent hover:bg-accent hover:text-white"
                >
                  Sadece Favorilerim <X className="size-3" aria-hidden="true" />
                </button>
              )}
              {query.trim() && (
                <button
                  type="button"
                  onClick={() => update(filters, sort, '', onlyFavs)}
                  className="chip border-brand/30 bg-brand-soft text-brand hover:bg-brand hover:text-white"
                >
                  “{query.trim()}” <X className="size-3" aria-hidden="true" />
                </button>
              )}
              {active.map(({ key, v, label }) => (
                <button
                  type="button"
                  key={`${key}-${v}`}
                  onClick={() => toggle(key, v)}
                  className="chip border-brand/30 bg-brand-soft text-brand hover:bg-brand hover:text-white"
                  aria-label={`${label} filtresini kaldır`}
                >
                  {label}
                  <X className="size-3" aria-hidden="true" />
                </button>
              ))}
              <button type="button" id="clear-filters" onClick={clearAll} className="ml-1 text-xs font-semibold text-accent hover:underline">
                Filtreleri Temizle
              </button>
            </div>
          )}

          <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="card h-[420px] animate-pulse bg-line/40" />)
              : results.map((r, i) => <RetreatCard key={r.slug} retreat={r} priority={i < 3} />)}
          </div>

          {!loading && results.length === 0 && (
            <div className="card mt-6 flex flex-col items-center px-6 py-16 text-center">
              <SearchX className="size-10 text-muted" aria-hidden="true" />
              <h2 className="mt-4 text-lg font-semibold">
                {onlyFavs ? 'Henüz favori inzivan yok' : 'Bu kriterlere uygun inziva bulamadık'}
              </h2>
              <p className="mt-1 text-sm text-muted">
                {onlyFavs
                  ? 'Beğendiğin inzivaların sağ üstündeki kalp ikonuna tıklayarak kaydedebilir ve karşılaştırabilirsin.'
                  : 'Birkaç filtreyi veya arama kelimesini kaldırmayı deneyebilirsin.'}
              </p>
              <button type="button" onClick={clearAll} className="btn btn-primary mt-6">
                {onlyFavs ? 'Tüm İnzivaları Gör' : 'Filtreleri Temizle'}
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Mobil filtre çekmecesi */}
      <dialog
        ref={drawerRef}
        id="filter-drawer"
        aria-labelledby="drawer-title"
        closedby="any"
        className="drawer m-0 h-dvh max-h-dvh w-[min(88vw,360px)] max-w-none border-r border-line bg-card p-0 text-ink"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h1 id="drawer-title" className="text-lg font-semibold">Filtreler</h1>
            <button type="button" onClick={() => drawerRef.current?.close()} className="btn btn-ghost -mr-2 px-2" aria-label="Filtreleri kapat">
              <X className="size-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-5">
            <FilterPanel filters={filters} monthOptions={monthOptions} onToggle={toggle} counts={counts} idPrefix="m-" />
          </div>
          <div className="flex gap-3 border-t border-line p-4">
            <button type="button" onClick={clearAll} className="btn btn-outline flex-1">Temizle</button>
            <button type="button" onClick={() => drawerRef.current?.close()} className="btn btn-primary flex-[2]">
              {results.length} sonucu göster
            </button>
          </div>
        </div>
      </dialog>

      {/* Karşılaştırma modalı */}
      <CompareDialog ref={compareRef} retreats={favoriteRetreats} onRemove={toggleFavorite} />
    </div>
  )
}
