import { forwardRef, useImperativeHandle, useRef } from 'react'
import { X, Check } from 'lucide-react'
import { Link } from '../lib/router'
import { formatDateRange, formatTL, nightsLabel } from '../lib/format'
import { useDialogLightDismiss } from '../lib/dialogFallback'
import { useI18n } from '../i18n/i18nContextObj'

const CompareDialog = forwardRef(function CompareDialog({ retreats, onRemove }, ref) {
  const { lang, t, tRegion, tTheme, tAmenity, tField } = useI18n()
  const dialogRef = useRef(null)
  useImperativeHandle(ref, () => ({
    showModal: () => dialogRef.current?.showModal(),
    close: () => dialogRef.current?.close(),
  }))
  useDialogLightDismiss(dialogRef)

  const items = retreats.slice(0, 3)

  return (
    <dialog
      ref={dialogRef}
      id="compare-dialog"
      aria-labelledby="compare-title"
      closedby="any"
      className="m-auto w-[min(100%-1.5rem,64rem)] max-h-[90dvh] overflow-y-auto rounded-3xl border border-line bg-card p-0 text-ink shadow-lift"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-card px-6 py-4">
        <div>
          <p className="eyebrow">{t.compare.eyebrow}</p>
          <h1 id="compare-title" className="mt-0.5 text-lg font-semibold">
            {t.compare.title(items.length)}
          </h1>
        </div>
        <button type="button" onClick={() => dialogRef.current?.close()} className="btn btn-ghost -mr-2 px-2" aria-label={t.compare.closeAria}>
          <X className="size-5" />
        </button>
      </div>

      {items.length < 2 ? (
        <div className="px-6 py-12 text-center text-sm text-muted">
          {t.compare.empty}
        </div>
      ) : (
        <div className="overflow-x-auto p-6">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line align-top">
                <th scope="col" className="w-36 pb-4 pr-4 text-xs font-semibold uppercase tracking-wider text-muted">{t.compare.feature}</th>
                {items.map((r) => (
                  <th scope="col" key={r.slug} className="w-1/3 px-3 pb-4 font-normal">
                    <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-line">
                      <img src={r.cover_url} alt={r.displayTitle || r.title} className="size-full object-cover" />
                      <button
                        type="button"
                        onClick={() => onRemove(r.slug)}
                        aria-label={t.compare.removeAria(r.displayTitle || r.title)}
                        className="absolute right-2 top-2 inline-flex size-7 items-center justify-center rounded-full bg-card/90 text-ink hover:bg-card cursor-pointer"
                      >
                        <X className="size-3.5" />
                      </button>
                    </div>
                    <Link
                      to={`/inziva/${r.slug}`}
                      onClick={() => dialogRef.current?.close()}
                      className="mt-2.5 block font-semibold text-ink hover:text-brand"
                    >
                      {r.displayTitle || r.title}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              <tr>
                <th scope="row" className="py-3 pr-4 font-medium text-muted">{t.compare.region}</th>
                {items.map((r) => <td key={r.slug} className="px-3 py-3">{tRegion(r.region)}</td>)}
              </tr>
              <tr>
                <th scope="row" className="py-3 pr-4 font-medium text-muted">{t.compare.theme}</th>
                {items.map((r) => <td key={r.slug} className="px-3 py-3">{tTheme(r.theme)}</td>)}
              </tr>
              <tr>
                <th scope="row" className="py-3 pr-4 font-medium text-muted">{t.compare.dateDuration}</th>
                {items.map((r) => (
                  <td key={r.slug} className="px-3 py-3">
                    {formatDateRange(r.start_date, r.duration_days, lang)}
                    <span className="block text-xs text-muted">{nightsLabel(r.duration_days, lang, r.region)}</span>
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="py-3 pr-4 font-medium text-muted">{t.compare.sharedRoom}</th>
                {items.map((r) => <td key={r.slug} className="px-3 py-3 font-bold text-brand">{formatTL(r.price_shared, lang)}</td>)}
              </tr>
              <tr>
                <th scope="row" className="py-3 pr-4 font-medium text-muted">{t.compare.singleRoom}</th>
                {items.map((r) => <td key={r.slug} className="px-3 py-3 font-semibold">{formatTL(r.price_single, lang)}</td>)}
              </tr>
              <tr>
                <th scope="row" className="py-3 pr-4 font-medium text-muted">{t.compare.level}</th>
                {items.map((r) => <td key={r.slug} className="px-3 py-3">{tField(r.level)}</td>)}
              </tr>
              <tr>
                <th scope="row" className="py-3 pr-4 font-medium text-muted">{t.compare.diets}</th>
                {items.map((r) => <td key={r.slug} className="px-3 py-3">{r.diets.map(tAmenity).join(', ') || '—'}</td>)}
              </tr>
              <tr className="align-top">
                <th scope="row" className="py-3 pr-4 font-medium text-muted">{t.compare.includes}</th>
                {items.map((r) => (
                  <td key={r.slug} className="px-3 py-3">
                    <ul className="space-y-1 text-xs text-muted" lang="tr">
                      {r.includes.slice(0, 4).map((inc) => (
                        <li key={inc} className="flex items-start gap-1.5">
                          <Check className="mt-0.5 size-3.5 shrink-0 text-brand" aria-hidden="true" />
                          <span>{inc}</span>
                        </li>
                      ))}
                    </ul>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-4 pr-4" />
                {items.map((r) => (
                  <td key={r.slug} className="px-3 py-4">
                    <Link
                      to={`/inziva/${r.slug}`}
                      onClick={() => dialogRef.current?.close()}
                      className="btn btn-primary w-full text-xs"
                    >
                      {t.compare.cta}
                    </Link>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </dialog>
  )
})

export default CompareDialog
