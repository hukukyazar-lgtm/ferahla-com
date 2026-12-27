import { forwardRef, useImperativeHandle, useMemo, useRef, useState } from 'react'
import { X, Sparkles, ArrowRight, RotateCcw, MapPin, CalendarDays } from 'lucide-react'
import { Link } from '../lib/router'
import { formatDateRange, formatTL } from '../lib/format'
import { useDialogLightDismiss } from '../lib/dialogFallback'
import { useI18n } from '../i18n/i18nContextObj'

function scoreRetreat(r, answers, natureOptions) {
  let score = 0
  if (answers.goal && r.theme === answers.goal) score += 4
  const natOpt = natureOptions.find((o) => o.id === answers.nature)
  if (natOpt?.regions && natOpt.regions.includes(r.region)) score += 3
  if (answers.duration === 'short' && r.duration_days <= 3) score += 2
  if (answers.duration === 'week' && r.duration_days >= 4) score += 2
  if (answers.budget === 'low' && r.price_shared < 10000) score += 2
  if (answers.budget === 'mid' && r.price_shared >= 10000 && r.price_shared <= 20000) score += 2
  if (answers.budget === 'high' && r.price_shared > 20000) score += 2
  if (r.is_featured) score += 0.5
  return score
}

const RetreatQuizDialog = forwardRef(function RetreatQuizDialog({ retreats }, ref) {
  const { lang, t, tTheme, tRegion, tRetreat } = useI18n()
  const dialogRef = useRef(null)
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState({})

  useImperativeHandle(ref, () => ({
    showModal: () => dialogRef.current?.showModal(),
    close: () => dialogRef.current?.close(),
  }))
  useDialogLightDismiss(dialogRef)

  const close = () => dialogRef.current?.close()
  const reset = () => {
    setStep(0)
    setAnswers({})
  }

  const questions = t.quiz.questions
  const done = step >= questions.length
  const currentQ = questions[step]

  const recommendations = useMemo(() => {
    if (!done) return []
    const natureOptions = questions[1]?.options || []
    return [...retreats]
      .map((r) => ({ r: tRetreat(r), score: scoreRetreat(r, answers, natureOptions) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((x) => x.r)
  }, [done, retreats, answers, questions, tRetreat])

  const selectOption = (optId) => {
    setAnswers((prev) => ({ ...prev, [currentQ.key]: optId }))
    setStep((s) => s + 1)
  }

  return (
    <dialog
      ref={dialogRef}
      id="quiz-dialog"
      aria-labelledby="quiz-title"
      closedby="any"
      className="m-auto w-[min(100%-1.5rem,42rem)] max-h-[90dvh] overflow-y-auto rounded-3xl border border-line bg-card p-0 text-ink shadow-lift"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-card px-6 py-4">
        <div className="flex items-center gap-2">
          <Sparkles className="size-4.5 text-accent" aria-hidden="true" />
          <h1 id="quiz-title" className="text-base font-semibold">
            {done ? t.quiz.titleDone : t.quiz.titleStep(step + 1, questions.length)}
          </h1>
        </div>
        <button type="button" onClick={close} className="btn btn-ghost -mr-2 px-2" aria-label={t.quiz.closeAria}>
          <X className="size-5" />
        </button>
      </div>

      {!done ? (
        <div className="p-6">
          <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-line">
            <div
              className="h-full rounded-full bg-brand transition-all duration-300"
              style={{ width: `${((step + 1) / questions.length) * 100}%` }}
            />
          </div>
          <h2 className="text-xl font-bold">{currentQ.title}</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {currentQ.options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => selectOption(opt.id)}
                className="card flex flex-col items-start p-4 text-left transition-all hover:border-brand hover:bg-brand-soft/40 cursor-pointer"
              >
                <span className="text-sm font-semibold text-ink">{opt.label}</span>
                <span className="mt-1 text-xs text-muted">{opt.desc}</span>
              </button>
            ))}
          </div>
          {step > 0 && (
            <button type="button" onClick={() => setStep((s) => s - 1)} className="btn btn-ghost mt-5 text-xs">
              {t.quiz.prev}
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4 p-6">
          <p className="text-sm text-muted">
            {t.quiz.resultIntro(recommendations.length)}
          </p>
          <div className="space-y-3">
            {recommendations.map((r, i) => (
              <Link
                key={r.slug}
                to={`/inziva/${r.slug}`}
                onClick={close}
                className="card group flex flex-col gap-3 p-4 transition-all hover:border-brand/50 hover:shadow-lift sm:flex-row sm:items-center"
              >
                <img src={r.cover_url} alt={r.displayTitle} className="h-24 w-full shrink-0 rounded-xl object-cover sm:w-32" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {i === 0 && <span className="rounded-full bg-accent px-2.5 py-0.5 font-semibold text-white">{t.quiz.bestMatch}</span>}
                    <span className="font-semibold text-brand">{tTheme(r.theme)}</span>
                  </div>
                  <h3 className="mt-1 font-semibold text-ink group-hover:text-brand">{r.displayTitle}</h3>
                  <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
                    <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" /> {tRegion(r.region)}</span>
                    <span className="inline-flex items-center gap-1"><CalendarDays className="size-3.5" /> {formatDateRange(r.start_date, r.duration_days, lang)}</span>
                  </p>
                </div>
                <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                  <span className="text-base font-bold text-ink">{formatTL(r.price_shared, lang)}</span>
                  <span className="text-xs font-semibold text-brand">{t.quiz.inspect}</span>
                </div>
              </Link>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <button type="button" onClick={reset} className="btn btn-outline text-xs">
              <RotateCcw className="size-3.5" /> {t.quiz.restart}
            </button>
            <Link to="/inzivalar" onClick={close} className="btn btn-primary text-xs">
              {t.quiz.seeAll} <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      )}
    </dialog>
  )
})

export default RetreatQuizDialog
