import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft, CalendarDays, Clock, MapPin, Star, Users, Check, X, ChevronDown, ChevronLeft, ChevronRight,
  Minus, Plus, BedDouble, BedSingle, Utensils, LoaderCircle, CircleCheck, ShieldCheck, BadgeCheck,
  Heart, MessageCircle, Compass, Sparkles, Images, Share2, Monitor, Info,
} from 'lucide-react'
import { Link } from '../lib/router'
import { createBooking, fetchRetreatPreview, fetchReviewsByRetreat } from '../lib/api'
import { formatDateRange, formatTL, initials, nightsLabel } from '../lib/format'
import { useFavorites } from '../lib/favoritesContext'
import { useDialogLightDismiss } from '../lib/dialogFallback'
import ReviewsSection from '../components/ReviewsSection'
import DraftPreviewBanner from '../components/DraftPreviewBanner'
import { buildRetreatJsonLd, setPageSeo } from '../lib/seo'
import { useI18n } from '../i18n/i18nContextObj'

function HostCard({ host }) {
  const { lang, t } = useI18n()
  if (!host) return null
  return (
    <section aria-labelledby="host-heading" className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-start">
      {host.avatar_url ? (
        <img src={host.avatar_url} alt={host.name} loading="lazy" className="size-20 shrink-0 rounded-full object-cover" />
      ) : (
        <span className="inline-flex size-20 shrink-0 items-center justify-center rounded-full bg-brand-soft text-2xl font-bold text-brand" aria-hidden="true">
          {initials(host.name)}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="eyebrow">{t.detail.hostEyebrow}</p>
        <h2 id="host-heading" className="mt-1 flex items-center gap-2 text-lg font-semibold">
          <Link to={`/egitmen/${host.slug}`} className="hover:text-brand">
            {host.name}
          </Link>
          <BadgeCheck className="size-5 text-brand" aria-label={t.detail.verifiedHostAria} />
        </h2>
        <p className="text-sm font-medium text-muted">
          {host.title}
          {host.years_experience ? ` · ${t.detail.yearsExp(host.years_experience)}` : ''}
        </p>
        {host.bio && <p className="mt-3 text-sm leading-relaxed text-muted" lang={host.hasTranslation ? lang : 'tr'}>{host.bio}</p>}
        <Link to={`/egitmen/${host.slug}`} id="host-profile-link" className="mt-3 inline-flex text-sm font-semibold text-brand hover:underline">
          {t.detail.hostProfileLink}
        </Link>
      </div>
    </section>
  )
}

function PhotoGallery({ images, title }) {
  const { lang, t } = useI18n()
  const lightboxRef = useRef(null)
  const [activeIdx, setActiveIdx] = useState(0)
  useDialogLightDismiss(lightboxRef)

  const list = images.length > 0 ? images : []
  const isRepresentative = (src) => typeof src === 'string' && src.startsWith('/images/retreat_')
  const repLabel = lang === 'en' ? 'Representative image' : 'Görsel temsilidir'
  const openAt = (idx) => {
    setActiveIdx(idx)
    lightboxRef.current?.showModal()
  }
  const prev = () => setActiveIdx((i) => (i - 1 + list.length) % list.length)
  const next = () => setActiveIdx((i) => (i + 1) % list.length)

  return (
    <div className="container-x mt-4">
      <div className="grid gap-3 md:grid-cols-3">
        <button
          type="button"
          onClick={() => openAt(0)}
          className={`group relative aspect-[16/9] overflow-hidden rounded-3xl bg-line text-left cursor-pointer ${
            list.length > 1 ? 'md:col-span-2 md:aspect-[16/10]' : 'md:col-span-3 md:max-h-[540px]'
          }`}
          aria-label={t.detail.openGalleryAria}
        >
          <img
            src={list[0]}
            alt={title}
            fetchPriority="high"
            className="size-full object-cover transition-transform duration-700 group-hover:scale-103"
          />
          {isRepresentative(list[0]) && (
            <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-ink/75 px-3 py-1 text-xs font-medium text-white/95 backdrop-blur">
              <Info className="size-3.5" aria-hidden="true" />
              {repLabel}
            </span>
          )}
          {list.length > 1 && (
            <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-ink/80 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur">
              <Images className="size-3.5" aria-hidden="true" />
              {t.detail.photosCount(list.length)}
            </span>
          )}
        </button>

        {list.length > 1 && (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-1">
            {list.slice(1, 3).map((src, idx) => (
              <button
                type="button"
                key={src + idx}
                onClick={() => openAt(idx + 1)}
                className="group relative aspect-[16/10] overflow-hidden rounded-2xl bg-line cursor-pointer md:aspect-auto md:h-full"
                aria-label={`${title} - ${idx + 2}`}
              >
                <img src={src} alt={`${title} - ${idx + 2}`} loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
                {idx === 1 && list.length > 3 && (
                  <span className="absolute inset-0 flex items-center justify-center bg-ink/45 text-sm font-semibold text-white">
                    {t.detail.morePhotos(list.length - 3)}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Dialog */}
      <dialog
        ref={lightboxRef}
        id="gallery-lightbox"
        aria-label={title}
        closedby="any"
        className="m-auto w-[min(100%-1.5rem,60rem)] max-h-[92dvh] overflow-hidden rounded-3xl border border-line bg-ink p-0 text-white shadow-lift"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
          <p className="text-xs font-medium text-white/80">
            {activeIdx + 1} / {list.length} · {title}
          </p>
          <button
            type="button"
            onClick={() => lightboxRef.current?.close()}
            className="inline-flex size-8 items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-white cursor-pointer"
            aria-label={t.detail.closeGalleryAria}
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="relative flex items-center justify-center bg-black/50">
          {list[activeIdx] && (
            <img src={list[activeIdx]} alt={`${title} - ${activeIdx + 1}`} className="max-h-[72dvh] w-full object-contain" />
          )}
          {list.length > 1 && (
            <>
              <button
                type="button"
                onClick={prev}
                aria-label={t.detail.prevPhotoAria}
                className="absolute left-3 inline-flex size-10 items-center justify-center rounded-full bg-ink/70 text-white hover:bg-ink cursor-pointer"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label={t.detail.nextPhotoAria}
                className="absolute right-3 inline-flex size-10 items-center justify-center rounded-full bg-ink/70 text-white hover:bg-ink cursor-pointer"
              >
                <ChevronRight className="size-5" />
              </button>
            </>
          )}
        </div>
        {list.length > 1 && (
          <div className="flex gap-2 overflow-x-auto bg-ink px-4 py-3">
            {list.map((src, idx) => (
              <button
                type="button"
                key={src + idx}
                onClick={() => setActiveIdx(idx)}
                className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-opacity cursor-pointer ${
                  idx === activeIdx ? 'border-accent opacity-100' : 'border-transparent opacity-55 hover:opacity-85'
                }`}
              >
                <img src={src} alt="" className="size-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </dialog>
    </div>
  )
}

function BookingBox({ retreat: r, source }) {
  const { lang, t, tAmenity } = useI18n()
  const isOnline = r.region === 'Online'
  const rooms = [
    r.room_types.includes('Paylaşımlı Oda') && { id: 'shared', label: t.detail.booking.roomShared, price: r.price_shared, icon: BedDouble },
    r.room_types.includes('Tek Kişilik Oda') && { id: 'single', label: t.detail.booking.roomSingle, price: r.price_single, icon: BedSingle },
  ].filter(Boolean)
  const participationFallback = rooms.length === 0 && r.room_types?.length > 0 ? tAmenity(r.room_types[0]) : null

  const [room, setRoom] = useState(rooms[0]?.id ?? 'shared')
  const maxGuests = Math.max(1, Math.min(6, r.spots_left || 6))
  const [guests, setGuests] = useState(1)
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')

  const unit = rooms.find((x) => x.id === room)?.price ?? r.price_shared
  const total = unit * guests

  async function onSubmit(e) {
    e.preventDefault()
    const form = e.currentTarget
    if (!form.reportValidity()) return
    const f = new FormData(form)
    setStatus('sending')
    setError('')
    const res = await createBooking({
      retreat_id: source === 'supabase' ? r.id : null,
      retreat_slug: r.slug,
      retreat_title: r.title,
      full_name: f.get('full_name').trim(),
      email: f.get('email').trim(),
      phone: f.get('phone').trim(),
      diet_note: f.get('diet_note').trim() || null,
      room_type: room,
      guests,
      total_price: total,
      kvkk_consent: f.get('kvkk') === 'on',
    })
    if (res.ok) setStatus('done')
    else {
      setStatus('error')
      setError(t.detail.booking.errorMsg)
    }
  }

  if (status === 'done') {
    return (
      <div className="card p-6 text-center" role="status">
        <CircleCheck className="mx-auto size-12 text-brand" aria-hidden="true" />
        <h2 className="mt-4 text-lg font-semibold">{t.detail.booking.doneTitle}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {t.detail.booking.doneText(r.host?.name ?? t.detail.booking.doneHostFallback)}
        </p>
        <div className="mt-5 rounded-xl bg-page p-4 text-left text-sm">
          <p className="flex justify-between gap-2">
            <span className="text-muted">{isOnline || rooms.length === 0 ? t.detail.booking.doneParticipation : t.detail.booking.doneRoom}</span>
            <span className="text-right font-medium">{rooms.find((x) => x.id === room)?.label || participationFallback || t.detail.onlineAccessLabel}</span>
          </p>
          <p className="mt-1 flex justify-between"><span className="text-muted">{t.detail.booking.doneGuests}</span><span className="font-medium">{guests}</span></p>
          <p className="mt-1 flex justify-between"><span className="text-muted">{t.detail.booking.doneTotal}</span><span className="font-semibold">{unit > 0 ? formatTL(total, lang) : (r.price_note || formatTL(total, lang))}</span></p>
        </div>
        <Link to="/inzivalar" className="btn btn-outline mt-5 w-full">{t.detail.booking.browseOther}</Link>
      </div>
    )
  }

  return (
    <div className="card overflow-hidden">
      <div className="border-b border-line p-6">
        <p className="text-xs text-muted">{t.detail.booking.perPerson}</p>
        {unit > 0 ? (
          <p className="text-3xl font-bold">{formatTL(unit, lang)}</p>
        ) : (
          <p className="mt-1 text-lg font-bold leading-snug text-ink">{r.price_note || formatTL(unit, lang)}</p>
        )}
        {unit > 0 && r.price_note && (
          <p className="mt-1.5 text-xs leading-relaxed text-muted">{r.price_note}</p>
        )}
        <p className="mt-1 text-xs text-muted">
          {formatDateRange(r.start_date, r.duration_days, lang)} · {nightsLabel(r.duration_days, lang, r.region)}
        </p>
        {r.spots_left > 0 && r.spots_left <= 5 && (
          <p className="mt-3 inline-flex rounded-full bg-accent px-3 py-1 text-xs font-semibold text-white">{t.detail.booking.lastSpots(r.spots_left)}</p>
        )}
      </div>

      <form onSubmit={onSubmit} noValidate className="space-y-5 p-6" aria-label={t.detail.booking.aria}>
        {rooms.length > 0 ? (
          <fieldset>
            <legend className="field-label">{t.detail.booking.roomType}</legend>
            <div className="grid gap-2">
              {rooms.map(({ id, label, price, icon: Icon }) => (
                <label
                  key={id}
                  className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-line px-4 py-3 text-sm transition-colors has-[:checked]:border-brand has-[:checked]:bg-brand-soft"
                >
                  <span className="flex items-center gap-3">
                    <input type="radio" name="room" value={id} checked={room === id} onChange={() => setRoom(id)} className="accent-brand" />
                    <Icon className="size-4 text-brand" aria-hidden="true" />
                    <span className="font-medium">{label}</span>
                  </span>
                  {price > 0 && <span className="font-semibold">{formatTL(price, lang)}</span>}
                </label>
              ))}
            </div>
          </fieldset>
        ) : participationFallback ? (
          <div>
            <p className="field-label">{t.detail.booking.participationType}</p>
            <div className="flex items-center gap-3 rounded-xl border border-brand/30 bg-brand-soft/60 px-4 py-3 text-sm font-medium text-brand">
              <Monitor className="size-4 shrink-0" aria-hidden="true" />
              <span>{participationFallback}</span>
            </div>
          </div>
        ) : null}

        <div>
          <span className="field-label" id="guests-label">{t.detail.booking.guestsLabel}</span>
          <div className="flex items-center justify-between rounded-xl border border-line px-2 py-1.5" role="group" aria-labelledby="guests-label">
            <button type="button" className="btn btn-ghost size-9 p-0" onClick={() => setGuests((g) => Math.max(1, g - 1))} disabled={guests <= 1} aria-label={t.detail.booking.decAria}>
              <Minus className="size-4" />
            </button>
            <output className="text-base font-semibold tabular-nums" aria-live="polite">{t.detail.booking.guestsOut(guests)}</output>
            <button type="button" className="btn btn-ghost size-9 p-0" onClick={() => setGuests((g) => Math.min(maxGuests, g + 1))} disabled={guests >= maxGuests} aria-label={t.detail.booking.incAria}>
              <Plus className="size-4" />
            </button>
          </div>
        </div>

        {unit > 0 && (
          <div className="rounded-xl bg-page p-4 text-sm">
            <p className="flex justify-between text-muted">
              <span>{t.detail.booking.calcLine(formatTL(unit, lang), guests)}</span>
              <span>{formatTL(total, lang)}</span>
            </p>
            <p className="mt-2 flex justify-between border-t border-line pt-2 text-base font-semibold">
              <span>{t.detail.booking.total}</span>
              <span id="booking-total">{formatTL(total, lang)}</span>
            </p>
          </div>
        )}

        <div className="space-y-3">
          <div>
            <label htmlFor="b-name" className="field-label">{t.detail.booking.name}</label>
            <input id="b-name" name="full_name" required minLength={3} maxLength={120} autoComplete="name" className="field" />
            <p className="field-error">{t.detail.booking.nameErr}</p>
          </div>
          <div>
            <label htmlFor="b-email" className="field-label">{t.detail.booking.email}</label>
            <input id="b-email" name="email" type="email" required autoComplete="email" className="field" placeholder={t.detail.booking.emailPh} />
            <p className="field-error">{t.detail.booking.emailErr}</p>
          </div>
          <div>
            <label htmlFor="b-phone" className="field-label">{t.detail.booking.phone}</label>
            <input id="b-phone" name="phone" type="tel" required minLength={10} maxLength={25} autoComplete="tel" className="field" placeholder="+90 5xx xxx xx xx" pattern="[0-9 +\(\)\-]{10,25}" />
            <p className="field-error">{t.detail.booking.phoneErr}</p>
          </div>
          <div>
            <label htmlFor="b-diet" className="field-label">{t.detail.booking.diet} <span className="font-normal text-muted">{t.detail.booking.optional}</span></label>
            <textarea id="b-diet" name="diet_note" rows={2} maxLength={1000} className="field resize-y" placeholder={t.detail.booking.dietPh} />
          </div>
          <label className="flex items-start gap-3 text-xs leading-relaxed text-muted">
            <input type="checkbox" name="kvkk" required className="check mt-0.5" />
            <span>
              {t.detail.booking.kvkkBefore}
              <Link to="/kvkk" className="font-medium text-ink underline hover:text-brand">{t.detail.booking.kvkkLink}</Link>
              {t.detail.booking.kvkkAfter}
            </span>
          </label>
        </div>

        {status === 'error' && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        <button type="submit" id="booking-submit" className="btn btn-primary h-12 w-full text-base" disabled={status === 'sending'}>
          {status === 'sending' && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
          {t.detail.booking.submit}
        </button>

        <button
          type="button"
          id="whatsapp-ask"
          onClick={() =>
            window.dispatchEvent(
              new CustomEvent('ferahla:ask', {
                detail: {
                  subject: `${r.displayTitle || r.title} (${formatDateRange(r.start_date, r.duration_days, lang)})`,
                },
              }),
            )
          }
          className="btn btn-outline w-full border-brand/30 text-brand hover:bg-brand-soft"
        >
          <MessageCircle className="size-4" aria-hidden="true" />
          {{ tr: 'Bize Sor', en: 'Ask Us', de: 'Frag uns', ru: 'Задать вопрос' }[lang] || 'Bize Sor'}
        </button>

        <p className="flex items-center justify-center gap-1.5 text-xs text-muted">
          <ShieldCheck className="size-3.5 text-brand" aria-hidden="true" />
          {t.detail.booking.noChargeNote} · <Link to="/iptal-iade" className="underline hover:text-brand">{t.detail.booking.freeCancelLink}</Link>
        </p>
      </form>
    </div>
  )
}

export default function RetreatDetail({ slug, retreat: publishedRetreat, previewToken, loading, source, onPublished }) {
  const { isFavorite, toggleFavorite } = useFavorites()
  const { lang, t, tTheme, tRegion, tAmenity, tField, tRetreat } = useI18n()
  const [previewState, setPreviewState] = useState({ key: null, data: null })
  const [reviews, setReviews] = useState([])
  const [shareCopied, setShareCopied] = useState(false)

  const previewKey = !publishedRetreat && previewToken && slug ? `${slug}:${previewToken}` : null

  useEffect(() => {
    if (!previewKey) return
    let alive = true
    fetchRetreatPreview(slug, previewToken)
      .then((res) => {
        if (!alive) return
        setPreviewState({ key: previewKey, data: res || null })
      })
      .catch(() => {
        if (!alive) return
        setPreviewState({ key: previewKey, data: null })
      })
    return () => {
      alive = false
    }
  }, [previewKey, previewToken, slug])

  const draftRetreat = previewKey && previewState.key === previewKey ? previewState.data : null
  const previewLoading = Boolean(previewKey && previewState.key !== previewKey)

  const rawRetreat = publishedRetreat || draftRetreat
  const r = rawRetreat ? tRetreat(rawRetreat) : null
  const effectiveSource = publishedRetreat ? source : draftRetreat ? 'supabase' : source

  useEffect(() => {
    if (!rawRetreat?.slug) return
    let alive = true
    fetchReviewsByRetreat(rawRetreat.slug).then((list) => {
      if (alive) setReviews(list)
    })
    return () => {
      alive = false
    }
  }, [rawRetreat?.slug])

  useEffect(() => {
    if (!r) return
    setPageSeo({
      title: `${r.displayTitle} | Ferahla.`,
      description: r.displaySummary || r.description,
      jsonLd: buildRetreatJsonLd(r, reviews),
    })
  }, [r, reviews])

  if (loading || previewLoading) {
    return (
      <div className="container-x pt-10">
        <div className="h-[420px] animate-pulse rounded-3xl bg-line/50" />
      </div>
    )
  }
  if (!r) {
    return (
      <section className="container-x py-32 text-center">
        <h1 className="text-2xl font-bold">{t.detail.notFoundTitle}</h1>
        <p className="mt-2 text-muted">{t.detail.notFoundText}</p>
        <Link to="/inzivalar" className="btn btn-primary mt-6">{t.detail.backAll}</Link>
      </section>
    )
  }

  const fav = isFavorite(r.slug)
  const isOnline = r.region === 'Online'

  const handleShare = async () => {
    const shareUrl = window.location.href.split('?')[0]
    if (navigator.share) {
      try {
        await navigator.share({ title: r.displayTitle, text: t.detail.shareText(r.displayTitle), url: shareUrl })
        return
      } catch {
        // Kullanıcı iptal ettiyse panoya kopyalamaya düşme
      }
    }
    await navigator.clipboard?.writeText(shareUrl)
    setShareCopied(true)
    setTimeout(() => setShareCopied(false), 2000)
  }

  return (
    <article className="pb-24 lg:pb-0">
      {previewToken && <DraftPreviewBanner retreat={r} token={previewToken} onPublished={onPublished} />}
      <div className="container-x flex flex-wrap items-center justify-between gap-3 pt-6">
        <Link to="/inzivalar" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-brand">
          <ArrowLeft className="size-4" aria-hidden="true" /> {t.detail.backAll}
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            id="share-retreat-btn"
            onClick={handleShare}
            className="btn btn-outline"
          >
            {shareCopied ? <Check className="size-4 text-brand" aria-hidden="true" /> : <Share2 className="size-4" aria-hidden="true" />}
            {shareCopied ? t.detail.copied : t.detail.share}
          </button>
          <button
            type="button"
            onClick={() => toggleFavorite(r.slug)}
            aria-pressed={fav}
            className={`btn ${fav ? 'bg-accent-soft text-accent border border-accent/30' : 'btn-outline'}`}
          >
            <Heart className={`size-4 ${fav ? 'fill-current' : ''}`} aria-hidden="true" />
            {fav ? t.detail.favActive : t.detail.favAdd}
          </button>
        </div>
      </div>

      {/* Çoklu Fotoğraf Galerisi — afiş üzerindeki metinlerin kapatılmaması için rozet başlık alanına taşındı */}
      <PhotoGallery images={r.gallery_urls} title={r.displayTitle} />

      <div className="container-x mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-10">
          <header>
            <div className="flex flex-wrap items-center gap-2.5 text-sm text-muted">
              <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
                {tTheme(r.theme)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                {isOnline ? <Monitor className="size-4 text-brand" aria-hidden="true" /> : <MapPin className="size-4" aria-hidden="true" />}
                {r.location ? `${r.location} · ` : ''}{tRegion(r.region)}
              </span>
            </div>
            <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">{r.displayTitle}</h1>
            {lang !== 'tr' && r.hasTitleTranslation && r.displayTitle !== r.title && (
              <p className="mt-1 text-xs text-muted" lang="tr">{t.detail.originalTitlePrefix} {r.title}</p>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="chip"><CalendarDays className="size-3.5" aria-hidden="true" />{formatDateRange(r.start_date, r.duration_days, lang)}</span>
              <span className="chip"><Clock className="size-3.5" aria-hidden="true" />{nightsLabel(r.duration_days, lang, r.region)}</span>
              <span className="chip"><Users className="size-3.5" aria-hidden="true" />{t.detail.maxPeople(r.capacity)}</span>
              {r.rating && (
                <span className="chip"><Star className="size-3.5 fill-accent text-accent" aria-hidden="true" />{r.rating.toFixed(1)} ({t.detail.reviewsCount(r.review_count)})</span>
              )}
            </div>

            {lang !== 'tr' && !r.hasBodyTranslation && t.detail.langNote && (
              <p className="mt-5 flex items-start gap-2.5 rounded-2xl border border-brand/20 bg-brand-soft/60 p-4 text-xs leading-relaxed text-brand">
                <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>{t.detail.langNote}</span>
              </p>
            )}

            {r.description && <p className="mt-6 text-base leading-relaxed text-muted" lang={r.hasBodyTranslation ? lang : 'tr'}>{r.description}</p>}

            {/* Seviye & Ulaşım bilgi kutusu */}
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="card flex items-start gap-3 p-4">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                  <Sparkles className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted">{t.detail.levelLabel}</p>
                  <p className="mt-0.5 text-sm font-medium text-ink">{tField(r.level)}</p>
                </div>
              </div>
              <div className="card flex items-start gap-3 p-4">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                  {isOnline ? <Monitor className="size-4" aria-hidden="true" /> : <Compass className="size-4" aria-hidden="true" />}
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted">{isOnline ? t.detail.onlineAccessLabel : t.detail.transportLabel}</p>
                  <p className="mt-0.5 text-sm font-medium text-ink">{isOnline ? t.detail.onlineAccessNote : tField(r.transport_note)}</p>
                </div>
              </div>
            </div>

            {r.diets.length > 0 && (
              <p className="mt-5 flex flex-wrap items-center gap-2 text-sm text-muted">
                <Utensils className="size-4 text-brand" aria-hidden="true" />
                {r.diets.map((d) => <span key={d} className="chip border-brand/20 text-brand">{tAmenity(d)}</span>)}
              </p>
            )}
          </header>

          <HostCard host={r.host} />

          {/* Dahil olanlar & dahil olmayanlar */}
          <section aria-labelledby="includes-heading" className="grid gap-6 sm:grid-cols-2">
            {r.includes.length > 0 && (
              <div className="card p-6">
                <h2 id="includes-heading" className="text-lg font-semibold">{t.detail.includesTitle}</h2>
                <ul className="mt-4 space-y-3" lang={r.hasBodyTranslation ? lang : 'tr'}>
                  {r.includes.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm">
                      <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                        <Check className="size-3" aria-hidden="true" />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {r.excludes.length > 0 && (
              <div className="card p-6">
                <h2 className="text-lg font-semibold">{t.detail.excludesTitle}</h2>
                <ul className="mt-4 space-y-3">
                  {r.excludes.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm text-muted">
                      <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-line text-muted">
                        <X className="size-3" aria-hidden="true" />
                      </span>
                      {tField(item)}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {r.program.length > 0 && (
            <section aria-labelledby="program-heading" className="accordion">
              <h2 id="program-heading" className="text-xl font-semibold">{t.detail.programTitle}</h2>
              <div className="card mt-4 divide-y divide-line overflow-hidden" lang={r.hasBodyTranslation ? lang : 'tr'}>
                {r.program.map((d, i) => (
                  <details key={d.day ?? i} open={i === 0} className="group">
                    <summary className="flex items-center gap-3 px-5 py-4 hover:bg-page">
                      <ChevronDown className="chev size-4 shrink-0 text-brand" aria-hidden="true" />
                      <span className="text-xs font-semibold uppercase tracking-wider text-accent">{t.detail.dayLabel(d.day)}</span>
                      <span className="font-semibold">{d.title}</span>
                    </summary>
                    <ul className="space-y-2 px-5 pb-5 pl-12 text-sm text-muted">
                      {(d.items || []).map((it) => (
                        <li key={it} className="relative before:absolute before:-left-4 before:top-2 before:size-1.5 before:rounded-full before:bg-line">
                          {it}
                        </li>
                      ))}
                    </ul>
                  </details>
                ))}
              </div>
            </section>
          )}

          {/* Katılımcı Yorumları */}
          <ReviewsSection retreat={r} reviews={reviews} source={effectiveSource} />

          {/* Sıkça Sorulan Sorular */}
          <section aria-labelledby="faq-heading" className="accordion">
            <h2 id="faq-heading" className="text-xl font-semibold">{t.detail.faqTitle}</h2>
            <div className="card mt-4 divide-y divide-line overflow-hidden">
              {t.detail.faqs.map((item) => (
                <details key={item.q}>
                  <summary className="flex items-center gap-3 px-5 py-4 text-sm font-semibold hover:bg-page">
                    <ChevronDown className="chev size-4 shrink-0 text-brand" aria-hidden="true" />
                    <span>{item.q}</span>
                  </summary>
                  <p className="px-5 pb-5 pl-12 text-sm leading-relaxed text-muted">{item.a}</p>
                </details>
              ))}
            </div>
          </section>
        </div>

        <aside id="booking" aria-label={t.detail.booking.asideAria} className="lg:sticky lg:top-24 lg:self-start">
          <BookingBox retreat={r} source={effectiveSource} key={r.slug} />
        </aside>
      </div>

      {/* Mobil alt çubuk */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-4">
          <p className="text-xs text-muted">
            {t.detail.booking.perPerson}
            {r.price_shared > 0 ? (
              <span className="block text-lg font-bold text-ink">{formatTL(r.price_shared, lang)}</span>
            ) : (
              <span className="block text-sm font-semibold text-ink line-clamp-2">{r.price_note || formatTL(r.price_shared, lang)}</span>
            )}
          </p>
          <a href="#booking" className="btn btn-primary">{t.detail.booking.mobileBarCta}</a>
        </div>
      </div>
    </article>
  )
}
