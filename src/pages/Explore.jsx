import { useMemo, useRef } from 'react'
import { SlidersHorizontal, X, SearchX } from 'lucide-react'
import RetreatCard from '../components/RetreatCard'
import { useRouter } from '../lib/routerContext'
import { useDialogLightDismiss } from '../lib/dialogFallback'
import { REGIONS, THEMES, DURATIONS, BUDGETS, AMENITIES } from '../data/fallbackRetreats'

const SORTS = [
  { id: 'recommended', label: 'Önerilen' },
  { id: 'price-asc', label: 'Fiyat (Artan)' },
  { id: 'price-desc', label: 'Fiyat (Azalan)' },
  { id: 'date', label: 'En Yakın Tarih' },
]

const EMPTY = { region: [], theme: [], duration: [], budget: [], amenity: [] }

// URL <-> filtre eşlemesi (arama çubuğu ve paylaşılabilir linkler için)
const PARAM = { region: 'bolge', theme: 'tema', duration: 'sure', budget: 'butce', amenity: 'ozellik' }

function fromSearch(search) {
  const p = new URLSearchParams(search)
  const f = structuredClone(EMPTY)
  for (const [key, param] of Object.entries(PARAM)) f[key] = p.getAll(param).filter(Boolean)
  return { filters: f, sort: p.get('sirala') || 'recommended' }
}

function toSearch(filters, sort) {
  const p = new URLSearchParams()
  for (const [key, param] of Object.entries(PARAM)) filters[key].forEach((v) => p.append(param, v))
  if (sort !== 'recommended') p.set('sirala', sort)
  const s = p.toString()
  return s ? `?${s}` : ''
}

function FilterGroup({ title, name, options, selected, onToggle, counts, idPrefix }) {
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

function FilterPanel({ filters, onToggle, counts, idPrefix = '' }) {
  return (
    <div id={`${idPrefix}filter-panel`}>
      <FilterGroup title="Bölge" name="region" options={REGIONS} selected={filters.region} idPrefix={idPrefix} onToggle={onToggle} counts={counts.region} />
      <FilterGroup title="Tema" name="theme" options={THEMES} selected={filters.theme} idPrefix={idPrefix} onToggle={onToggle} counts={counts.theme} />
      <FilterGroup title="Süre" name="duration" options={DURATIONS} selected={filters.duration} idPrefix={idPrefix} onToggle={onToggle} counts={counts.duration} />
      <FilterGroup title="Bütçe (kişi başı)" name="budget" options={BUDGETS} selected={filters.budget} idPrefix={idPrefix} onToggle={onToggle} counts={counts.budget} />
      <FilterGroup title="Beslenme & Konaklama" name="amenity" options={AMENITIES} selected={filters.amenity} idPrefix={idPrefix} onToggle={onToggle} counts={counts.amenity} />
    </div>
  )
}

const matches = (r, f) =>
  (!f.region.length || f.region.includes(r.region)) &&
  (!f.theme.length || f.theme.includes(r.theme)) &&
  (!f.duration.length || DURATIONS.some((d) => f.duration.includes(d.id) && d.test(r.duration_days))) &&
  (!f.budget.length || BUDGETS.some((b) => f.budget.includes(b.id) && b.test(r.price_shared))) &&
  f.amenity.every((a) => r.diets.includes(a) || r.room_types.includes(a))

export default function Explore({ retreats, loading, search }) {
  const { navigate } = useRouter()
  const { filters, sort } = useMemo(() => fromSearch(search), [search])
  const drawerRef = useRef(null)
  useDialogLightDismiss(drawerRef)

  const update = (nextFilters, nextSort = sort) => {
    navigate(`/inzivalar${toSearch(nextFilters, nextSort)}`, { replace: true })
  }

  const toggle = (key, value) => {
    const cur = filters[key]
    update({ ...filters, [key]: cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value] })
  }

  const clearAll = () => update(structuredClone(EMPTY))

  const results = useMemo(() => {
    const list = retreats.filter((r) => matches(r, filters))
    const sorters = {
      recommended: (a, b) => Number(b.is_featured) - Number(a.is_featured) || (b.rating ?? 0) - (a.rating ?? 0),
      'price-asc': (a, b) => a.price_shared - b.price_shared,
      'price-desc': (a, b) => b.price_shared - a.price_shared,
      date: (a, b) => a.start_date.localeCompare(b.start_date),
    }
    return list.sort(sorters[sort] || sorters.recommended)
  }, [retreats, filters, sort])

  // Her seçenek için "bu seçilirse kaç sonuç" sayısı
  const counts = useMemo(() => {
    const c = {}
    const groups = {
      region: REGIONS, theme: THEMES, duration: DURATIONS.map((d) => d.id), budget: BUDGETS.map((b) => b.id), amenity: AMENITIES,
    }
    for (const [key, opts] of Object.entries(groups)) {
      c[key] = {}
      for (const v of opts) {
        const f = { ...filters, [key]: key === 'amenity' ? [...new Set([...filters.amenity, v])] : [v] }
        c[key][v] = retreats.filter((r) => matches(r, f)).length
      }
    }
    return c
  }, [retreats, filters])

  const labelOf = (key, v) =>
    key === 'duration' ? DURATIONS.find((d) => d.id === v)?.label : key === 'budget' ? BUDGETS.find((b) => b.id === v)?.label : v

  const active = Object.entries(filters).flatMap(([key, vals]) => vals.map((v) => ({ key, v, label: labelOf(key, v) })))

  return (
    <div className="container-x pb-8 pt-10">
      <header className="flex flex-col gap-2">
        <p className="eyebrow">Keşfet</p>
        <h1 className="text-3xl font-bold sm:text-4xl">Türkiye’deki inzivalar</h1>
        <p className="text-sm text-muted">Yoga kampları, nefes & detoks, sessizlik ve longevity programlarını karşılaştır.</p>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[264px_1fr]">
        {/* Masaüstü filtre paneli */}
        <aside className="hidden lg:block" aria-label="Filtreler">
          <div className="card sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold">Filtreler</h2>
              {active.length > 0 && (
                <button type="button" onClick={clearAll} className="text-xs font-semibold text-accent hover:underline">
                  Temizle
                </button>
              )}
            </div>
            <FilterPanel filters={filters} onToggle={toggle} counts={counts} />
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
                onChange={(e) => update(filters, e.target.value)}
                className="field w-auto cursor-pointer rounded-full py-2 pr-8"
              >
                {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </div>
          </div>

          {active.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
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
              <h2 className="mt-4 text-lg font-semibold">Bu kriterlere uygun inziva bulamadık</h2>
              <p className="mt-1 text-sm text-muted">Birkaç filtreyi kaldırmayı deneyebilirsin.</p>
              <button type="button" onClick={clearAll} className="btn btn-primary mt-6">Filtreleri Temizle</button>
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
            <FilterPanel filters={filters} onToggle={toggle} counts={counts} idPrefix="m-" />
          </div>
          <div className="flex gap-3 border-t border-line p-4">
            <button type="button" onClick={clearAll} className="btn btn-outline flex-1">Temizle</button>
            <button type="button" onClick={() => drawerRef.current?.close()} className="btn btn-primary flex-[2]">
              {results.length} sonucu göster
            </button>
          </div>
        </div>
      </dialog>
    </div>
  )
}
