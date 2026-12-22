import { useState } from 'react'
import {
  ArrowLeft, CalendarDays, Clock, MapPin, Star, Users, Check, ChevronDown, Minus, Plus,
  BedDouble, BedSingle, Utensils, LoaderCircle, CircleCheck, ShieldCheck, BadgeCheck,
} from 'lucide-react'
import { Link } from '../lib/router'
import { createBooking } from '../lib/api'
import { formatDateRange, formatTL, initials, nightsLabel } from '../lib/format'

function HostCard({ host }) {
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
      <div>
        <p className="eyebrow">Eğitmenin</p>
        <h2 id="host-heading" className="mt-1 flex items-center gap-2 text-lg font-semibold">
          {host.name}
          <BadgeCheck className="size-5 text-brand" aria-label="Doğrulanmış eğitmen" />
        </h2>
        <p className="text-sm font-medium text-muted">
          {host.title}
          {host.years_experience ? ` · ${host.years_experience} yıl deneyim` : ''}
        </p>
        {host.bio && <p className="mt-3 text-sm leading-relaxed text-muted">{host.bio}</p>}
      </div>
    </section>
  )
}

function BookingBox({ retreat: r, source }) {
  const rooms = [
    r.room_types.includes('Paylaşımlı Oda') && { id: 'shared', label: 'Paylaşımlı Oda', price: r.price_shared, icon: BedDouble },
    r.room_types.includes('Tek Kişilik Oda') && { id: 'single', label: 'Tek Kişilik Oda', price: r.price_single, icon: BedSingle },
  ].filter(Boolean)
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
      setError('Ön rezervasyonunuz iletilemedi. Lütfen bilgileri kontrol edip tekrar deneyin.')
    }
  }

  if (status === 'done') {
    return (
      <div className="card p-6 text-center" role="status">
        <CircleCheck className="mx-auto size-12 text-brand" aria-hidden="true" />
        <h2 className="mt-4 text-lg font-semibold">Ön rezervasyonun alındı!</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {r.host?.name ?? 'Eğitmen'} 48 saat içinde yerini onaylayacak. Ödeme bağlantısı ve detaylar e-postana gönderilecek.
        </p>
        <div className="mt-5 rounded-xl bg-page p-4 text-left text-sm">
          <p className="flex justify-between"><span className="text-muted">Oda</span><span className="font-medium">{rooms.find((x) => x.id === room)?.label}</span></p>
          <p className="mt-1 flex justify-between"><span className="text-muted">Kişi</span><span className="font-medium">{guests}</span></p>
          <p className="mt-1 flex justify-between"><span className="text-muted">Tahmini toplam</span><span className="font-semibold">{formatTL(total)}</span></p>
        </div>
        <Link to="/inzivalar" className="btn btn-outline mt-5 w-full">Diğer inzivalara göz at</Link>
      </div>
    )
  }

  return (
    <div className="card overflow-hidden">
      <div className="border-b border-line p-6">
        <p className="text-xs text-muted">kişi başı</p>
        <p className="text-3xl font-bold">{formatTL(unit)}</p>
        <p className="mt-1 text-xs text-muted">{formatDateRange(r.start_date, r.duration_days)} · {nightsLabel(r.duration_days)}</p>
        {r.spots_left > 0 && r.spots_left <= 5 && (
          <p className="mt-3 inline-flex rounded-full bg-accent px-3 py-1 text-xs font-semibold text-white">Son {r.spots_left} kontenjan</p>
        )}
      </div>

      <form onSubmit={onSubmit} noValidate className="space-y-5 p-6" aria-label="Ön rezervasyon formu">
        <fieldset>
          <legend className="field-label">Oda tipi</legend>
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
                <span className="font-semibold">{formatTL(price)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <span className="field-label" id="guests-label">Kişi sayısı</span>
          <div className="flex items-center justify-between rounded-xl border border-line px-2 py-1.5" role="group" aria-labelledby="guests-label">
            <button type="button" className="btn btn-ghost size-9 p-0" onClick={() => setGuests((g) => Math.max(1, g - 1))} disabled={guests <= 1} aria-label="Kişi azalt">
              <Minus className="size-4" />
            </button>
            <output className="text-base font-semibold tabular-nums" aria-live="polite">{guests} kişi</output>
            <button type="button" className="btn btn-ghost size-9 p-0" onClick={() => setGuests((g) => Math.min(maxGuests, g + 1))} disabled={guests >= maxGuests} aria-label="Kişi artır">
              <Plus className="size-4" />
            </button>
          </div>
        </div>

        <div className="rounded-xl bg-page p-4 text-sm">
          <p className="flex justify-between text-muted">
            <span>{formatTL(unit)} × {guests} kişi</span>
            <span>{formatTL(total)}</span>
          </p>
          <p className="mt-2 flex justify-between border-t border-line pt-2 text-base font-semibold">
            <span>Toplam</span>
            <span id="booking-total">{formatTL(total)}</span>
          </p>
        </div>

        <div className="space-y-3">
          <div>
            <label htmlFor="b-name" className="field-label">Ad Soyad</label>
            <input id="b-name" name="full_name" required minLength={3} maxLength={120} autoComplete="name" className="field" />
            <p className="field-error">Lütfen adınızı ve soyadınızı girin.</p>
          </div>
          <div>
            <label htmlFor="b-email" className="field-label">E-posta</label>
            <input id="b-email" name="email" type="email" required autoComplete="email" className="field" placeholder="ornek@eposta.com" />
            <p className="field-error">Geçerli bir e-posta girin (ör. ad@eposta.com).</p>
          </div>
          <div>
            <label htmlFor="b-phone" className="field-label">Telefon</label>
            <input id="b-phone" name="phone" type="tel" required minLength={10} maxLength={25} autoComplete="tel" className="field" placeholder="05xx xxx xx xx" pattern="[0-9 +\(\)\-]{10,25}" />
            <p className="field-error">Geçerli bir telefon numarası girin (ör. 0532 123 45 67).</p>
          </div>
          <div>
            <label htmlFor="b-diet" className="field-label">Beslenme / Alerji notu <span className="font-normal text-muted">(isteğe bağlı)</span></label>
            <textarea id="b-diet" name="diet_note" rows={2} maxLength={1000} className="field resize-y" placeholder="ör. Vegan beslenirim, fıstık alerjim var." />
          </div>
          <label className="flex items-start gap-3 text-xs leading-relaxed text-muted">
            <input type="checkbox" name="kvkk" required className="check mt-0.5" />
            <span>
              Kişisel verilerimin ön rezervasyon sürecinin yürütülmesi amacıyla <span className="font-medium text-ink underline">KVKK Aydınlatma Metni</span> kapsamında işlenmesini ve eğitmenle paylaşılmasını kabul ediyorum.
            </span>
          </label>
        </div>

        {status === 'error' && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        <button type="submit" id="booking-submit" className="btn btn-primary h-12 w-full text-base" disabled={status === 'sending'}>
          {status === 'sending' && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
          Ön Rezervasyon Yap
        </button>
        <p className="flex items-center justify-center gap-1.5 text-xs text-muted">
          <ShieldCheck className="size-3.5 text-brand" aria-hidden="true" />
          Şu an ödeme alınmaz · Ücretsiz iptal
        </p>
      </form>
    </div>
  )
}

export default function RetreatDetail({ retreat: r, loading, source }) {
  if (loading) {
    return (
      <div className="container-x pt-10">
        <div className="h-[420px] animate-pulse rounded-3xl bg-line/50" />
      </div>
    )
  }
  if (!r) {
    return (
      <section className="container-x py-32 text-center">
        <h1 className="text-2xl font-bold">İnziva bulunamadı</h1>
        <p className="mt-2 text-muted">Bu inziva yayından kaldırılmış olabilir.</p>
        <Link to="/inzivalar" className="btn btn-primary mt-6">Tüm inzivalar</Link>
      </section>
    )
  }

  return (
    <article className="pb-24 lg:pb-0">
      <div className="container-x pt-6">
        <Link to="/inzivalar" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-brand">
          <ArrowLeft className="size-4" aria-hidden="true" /> Tüm inzivalar
        </Link>
      </div>

      {/* Kapak */}
      <div className="container-x mt-4">
        <div className="relative aspect-[16/9] overflow-hidden rounded-3xl bg-line sm:aspect-[21/9]">
          <img src={r.cover_url} alt={r.title} fetchPriority="high" className="size-full object-cover" />
          <span className="absolute left-4 top-4 rounded-full bg-card/95 px-3 py-1 text-xs font-semibold text-brand">{r.theme}</span>
        </div>
      </div>

      <div className="container-x mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-10">
          <header>
            <p className="flex items-center gap-1.5 text-sm text-muted">
              <MapPin className="size-4" aria-hidden="true" />
              {r.location ? `${r.location} · ` : ''}{r.region}
            </p>
            <h1 className="mt-2 text-3xl font-bold leading-tight sm:text-4xl">{r.title}</h1>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="chip"><CalendarDays className="size-3.5" aria-hidden="true" />{formatDateRange(r.start_date, r.duration_days)}</span>
              <span className="chip"><Clock className="size-3.5" aria-hidden="true" />{nightsLabel(r.duration_days)}</span>
              <span className="chip"><Users className="size-3.5" aria-hidden="true" />En fazla {r.capacity} kişi</span>
              {r.rating && (
                <span className="chip"><Star className="size-3.5 fill-accent text-accent" aria-hidden="true" />{r.rating.toFixed(1)} ({r.review_count} yorum)</span>
              )}
            </div>
            {r.description && <p className="mt-6 text-base leading-relaxed text-muted">{r.description}</p>}
            {r.diets.length > 0 && (
              <p className="mt-4 flex flex-wrap items-center gap-2 text-sm text-muted">
                <Utensils className="size-4 text-brand" aria-hidden="true" />
                {r.diets.map((d) => <span key={d} className="chip border-brand/20 text-brand">{d}</span>)}
              </p>
            )}
          </header>

          <HostCard host={r.host} />

          {r.includes.length > 0 && (
            <section aria-labelledby="includes-heading">
              <h2 id="includes-heading" className="text-xl font-semibold">Fiyata dahil olanlar</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {r.includes.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm">
                    <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                      <Check className="size-3" aria-hidden="true" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {r.program.length > 0 && (
            <section aria-labelledby="program-heading" className="accordion">
              <h2 id="program-heading" className="text-xl font-semibold">Günlük program</h2>
              <div className="card mt-4 divide-y divide-line overflow-hidden">
                {r.program.map((d, i) => (
                  <details key={d.day ?? i} open={i === 0} className="group">
                    <summary className="flex items-center gap-3 px-5 py-4 hover:bg-page">
                      <ChevronDown className="chev size-4 shrink-0 text-brand" aria-hidden="true" />
                      <span className="text-xs font-semibold uppercase tracking-wider text-accent">{d.day}. Gün</span>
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
        </div>

        <aside id="booking" aria-label="Ön rezervasyon" className="lg:sticky lg:top-24 lg:self-start">
          <BookingBox retreat={r} source={source} key={r.slug} />
        </aside>
      </div>

      {/* Mobil alt çubuk */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-4">
          <p className="text-xs text-muted">
            kişi başı
            <span className="block text-lg font-bold text-ink">{formatTL(r.price_shared)}</span>
          </p>
          <a href="#booking" className="btn btn-primary">Ön Rezervasyon</a>
        </div>
      </div>
    </article>
  )
}
