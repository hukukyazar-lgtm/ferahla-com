import { forwardRef, useImperativeHandle, useRef } from 'react'
import { X, Check } from 'lucide-react'
import { Link } from '../lib/router'
import { formatDateRange, formatTL, nightsLabel } from '../lib/format'
import { useDialogLightDismiss } from '../lib/dialogFallback'

const CompareDialog = forwardRef(function CompareDialog({ retreats, onRemove }, ref) {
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
          <p className="eyebrow">Yan yana karşılaştır</p>
          <h1 id="compare-title" className="mt-0.5 text-lg font-semibold">
            Favori İnzivalar ({items.length})
          </h1>
        </div>
        <button type="button" onClick={() => dialogRef.current?.close()} className="btn btn-ghost -mr-2 px-2" aria-label="Kapat">
          <X className="size-5" />
        </button>
      </div>

      {items.length < 2 ? (
        <div className="px-6 py-12 text-center text-sm text-muted">
          Karşılaştırmak için en az 2 inzivayı favorilerine (kalp ikonu) eklemelisin.
        </div>
      ) : (
        <div className="overflow-x-auto p-6">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line align-top">
                <th className="w-36 pb-4 pr-4 text-xs font-semibold uppercase tracking-wider text-muted">Özellik</th>
                {items.map((r) => (
                  <th key={r.slug} className="w-1/3 pb-4 px-3 font-normal">
                    <div className="relative overflow-hidden rounded-xl bg-line aspect-[16/10]">
                      <img src={r.cover_url} alt={r.title} className="size-full object-cover" />
                      <button
                        type="button"
                        onClick={() => onRemove(r.slug)}
                        aria-label={`${r.title} karşılaştırmadan çıkar`}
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
                      {r.title}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              <tr>
                <td className="py-3 pr-4 font-medium text-muted">Bölge</td>
                {items.map((r) => <td key={r.slug} className="px-3 py-3">{r.region}</td>)}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-muted">Tema</td>
                {items.map((r) => <td key={r.slug} className="px-3 py-3">{r.theme}</td>)}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-muted">Tarih & Süre</td>
                {items.map((r) => (
                  <td key={r.slug} className="px-3 py-3">
                    {formatDateRange(r.start_date, r.duration_days)}
                    <span className="block text-xs text-muted">{nightsLabel(r.duration_days)}</span>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-muted">Paylaşımlı Oda</td>
                {items.map((r) => <td key={r.slug} className="px-3 py-3 font-bold text-brand">{formatTL(r.price_shared)}</td>)}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-muted">Tek Kişilik Oda</td>
                {items.map((r) => <td key={r.slug} className="px-3 py-3 font-semibold">{formatTL(r.price_single)}</td>)}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-muted">Seviye</td>
                {items.map((r) => <td key={r.slug} className="px-3 py-3">{r.level}</td>)}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-muted">Beslenme</td>
                {items.map((r) => <td key={r.slug} className="px-3 py-3">{r.diets.join(', ') || '—'}</td>)}
              </tr>
              <tr className="align-top">
                <td className="py-3 pr-4 font-medium text-muted">Dahil Olanlar</td>
                {items.map((r) => (
                  <td key={r.slug} className="px-3 py-3">
                    <ul className="space-y-1 text-xs text-muted">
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
                      İncele & Ön Rezervasyon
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
