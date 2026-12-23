import { useState } from 'react'
import { Eye, Check, Pencil, LoaderCircle, CircleCheck } from 'lucide-react'
import { submitPreviewFeedback } from '../lib/api'

export default function DraftPreviewBanner({ retreat, token, onPublished }) {
  const [mode, setMode] = useState('idle') // idle | edit | sending | approved | requested | error
  const [note, setNote] = useState('')
  const [contact, setContact] = useState('')
  const [error, setError] = useState('')

  async function handleAction(action) {
    setMode('sending')
    setError('')
    const res = await submitPreviewFeedback({
      slug: retreat.slug,
      token,
      action,
      note,
      contact,
    })
    if (res.ok) {
      if (action === 'approve') {
        setMode('approved')
        onPublished?.()
      } else {
        setMode('requested')
      }
    } else {
      setMode('error')
      setError(res.error || 'İşlem tamamlanamadı.')
    }
  }

  return (
    <div id="draft-preview-banner" className="border-b border-accent/30 bg-accent-soft">
      <div className="container-x py-4">
        {mode === 'approved' ? (
          <div role="status" className="flex items-center gap-3 text-sm font-medium text-brand">
            <CircleCheck className="size-5 shrink-0" aria-hidden="true" />
            <span>Harika! Sayfanız onaylandı ve Ferahla. vitrininde yayına alındı.</span>
          </div>
        ) : mode === 'requested' ? (
          <div role="status" className="flex items-center gap-3 text-sm font-medium text-brand">
            <CircleCheck className="size-5 shrink-0" aria-hidden="true" />
            <span>Düzenleme notunuz ekibimize iletildi. Güncelledikten sonra tekrar paylaşacağız.</span>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-white">
                  <Eye className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">
                    Özel Taslak Önizleme — {retreat.is_published ? 'Yayında' : 'Henüz Vitrinde Değil'}
                  </p>
                  <p className="text-xs text-muted">
                    Bu sayfa yalnızca sizin incelemeniz için hazırlandı. Onayladığınızda ücretsiz olarak yayına alınır.
                  </p>
                </div>
              </div>
              {!retreat.is_published && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    id="preview-approve-btn"
                    onClick={() => handleAction('approve')}
                    disabled={mode === 'sending'}
                    className="btn btn-primary text-xs"
                  >
                    {mode === 'sending' ? <LoaderCircle className="size-3.5 animate-spin" /> : <Check className="size-3.5" />}
                    Onayla ve Yayınla
                  </button>
                  <button
                    type="button"
                    id="preview-request-changes-btn"
                    onClick={() => setMode((m) => (m === 'edit' ? 'idle' : 'edit'))}
                    className="btn btn-outline bg-card text-xs"
                  >
                    <Pencil className="size-3.5" />
                    Düzenleme İste
                  </button>
                </div>
              )}
            </div>

            {mode === 'edit' && (
              <div className="card grid gap-3 p-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="preview-note" className="field-label text-xs">
                    Neleri güncelleyelim? (Tarih, fiyat, program, fotoğraf vb.)
                  </label>
                  <textarea
                    id="preview-note"
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="ör. Fiyatı 14.500 TL yapalım, başlangıç tarihini 22 Mayıs olarak güncelleyelim."
                    className="field text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="preview-contact" className="field-label text-xs">
                    İletişim (E-posta veya Instagram / Telefon)
                  </label>
                  <input
                    id="preview-contact"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="ornek@eposta.com"
                    className="field text-xs"
                  />
                </div>
                <div className="flex items-end justify-end gap-2">
                  <button type="button" onClick={() => setMode('idle')} className="btn btn-outline text-xs">
                    Vazgeç
                  </button>
                  <button
                    type="button"
                    id="preview-send-changes"
                    onClick={() => handleAction('request_changes')}
                    className="btn btn-primary text-xs"
                  >
                    Notu Gönder
                  </button>
                </div>
              </div>
            )}

            {mode === 'error' && (
              <p role="alert" className="text-xs font-medium text-red-700">{error}</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
