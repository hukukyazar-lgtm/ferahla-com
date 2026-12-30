import { useState } from 'react'
import { Star, CircleCheck, LoaderCircle, MessageSquarePlus } from 'lucide-react'
import { createReview } from '../lib/api'
import { useI18n } from '../i18n/i18nContextObj'

export default function ReviewsSection({ retreat, reviews, source }) {
  const { meta, t } = useI18n()
  const [openForm, setOpenForm] = useState(false)
  const [rating, setRating] = useState(5)
  const [status, setStatus] = useState('idle') // idle | sending | done | error
  const [error, setError] = useState('')

  const avg =
    reviews.length > 0
      ? (reviews.reduce((sum, x) => sum + Number(x.rating || 5), 0) / reviews.length).toFixed(1)
      : retreat.rating?.toFixed(1)

  async function onSubmit(e) {
    e.preventDefault()
    const form = e.currentTarget
    if (!form.reportValidity()) return
    const f = new FormData(form)
    setStatus('sending')
    setError('')
    const res = await createReview({
      retreat_id: source === 'supabase' ? retreat.id : null,
      retreat_slug: retreat.slug,
      author_name: f.get('author_name').trim(),
      rating,
      comment: f.get('comment').trim(),
    })
    if (res.ok) {
      setStatus('done')
      form.reset()
    } else {
      setStatus('error')
      setError(t.reviews.errMsg)
    }
  }

  return (
    <section aria-labelledby="reviews-heading" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="reviews-heading" className="text-xl font-semibold">{t.reviews.title}</h2>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
            <Star className="size-4 fill-accent text-accent" aria-hidden="true" />
            <span className="font-semibold text-ink">{avg || '4.9'}</span>
            {reviews.length === 0 && (retreat.review_count || retreat.reviewCount) > 0 ? (
              <span>{t.reviews.googleCount(retreat.review_count || retreat.reviewCount)}</span>
            ) : (
              <span>· {t.reviews.verifiedCount(reviews.length)}</span>
            )}
          </p>
        </div>
        <button
          type="button"
          id="toggle-review-form"
          onClick={() => {
            setOpenForm((o) => !o)
            setStatus('idle')
          }}
          className="btn btn-outline"
        >
          <MessageSquarePlus className="size-4" aria-hidden="true" />
          {t.reviews.writeBtn}
        </button>
      </div>

      {openForm && (
        <div className="card p-6">
          {status === 'done' ? (
            <div role="status" className="flex items-start gap-3 text-sm text-brand">
              <CircleCheck className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold">{t.reviews.doneTitle}</p>
                <p className="mt-0.5 text-muted">{t.reviews.doneText}</p>
              </div>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="space-y-4">
              <div>
                <span className="field-label">{t.reviews.ratingLabel}</span>
                <div className="flex items-center gap-1" role="radiogroup" aria-label={t.reviews.ratingAria}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      aria-label={t.reviews.starAria(n)}
                      aria-pressed={rating >= n}
                      className="p-1 cursor-pointer"
                    >
                      <Star className={`size-6 ${rating >= n ? 'fill-accent text-accent' : 'text-line'}`} />
                    </button>
                  ))}
                  <span className="ml-2 text-xs font-medium text-muted">{rating} / 5</span>
                </div>
              </div>
              <div>
                <label htmlFor="rv-name" className="field-label">{t.reviews.nameLabel}</label>
                <input id="rv-name" name="author_name" required minLength={2} maxLength={80} className="field" />
                <p className="field-error">{t.reviews.nameErr}</p>
              </div>
              <div>
                <label htmlFor="rv-comment" className="field-label">{t.reviews.commentLabel}</label>
                <textarea id="rv-comment" name="comment" required minLength={10} maxLength={1200} rows={3} className="field resize-y" placeholder={t.reviews.commentPh} />
                <p className="field-error">{t.reviews.commentErr}</p>
              </div>
              {status === 'error' && <p role="alert" className="text-xs font-medium text-red-700">{error}</p>}
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setOpenForm(false)} className="btn btn-outline">{t.reviews.cancel}</button>
                <button type="submit" id="review-submit" className="btn btn-primary" disabled={status === 'sending'}>
                  {status === 'sending' && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
                  {t.reviews.submit}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {reviews.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {reviews.map((rv) => (
            <article key={rv.id} className="card p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-ink">{rv.author_name}</p>
                <span className="inline-flex items-center gap-0.5 text-accent" aria-label={t.reviews.starAria(rv.rating)}>
                  {Array.from({ length: rv.rating }).map((_, i) => (
                    <Star key={i} className="size-3.5 fill-current" aria-hidden="true" />
                  ))}
                </span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">{rv.comment}</p>
              {rv.created_at && (
                <p className="mt-3 text-xs text-muted/80">
                  {new Date(rv.created_at).toLocaleDateString(meta.intlLocale, { month: 'long', year: 'numeric' })}
                </p>
              )}
            </article>
          ))}
        </div>
      ) : (
        <div className="card p-6 text-sm text-muted">
          {t.reviews.empty}
        </div>
      )}
    </section>
  )
}
