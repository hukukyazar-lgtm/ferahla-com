import { useEffect } from 'react'
import { ArrowLeft, BadgeCheck, MapPin, Award, Sparkles } from 'lucide-react'
import { Link } from '../lib/router'
import RetreatCard from '../components/RetreatCard'
import { initials } from '../lib/format'
import { buildHostJsonLd, setPageSeo } from '../lib/seo'
import { useI18n } from '../i18n/i18nContextObj'

export default function HostProfile({ slug, retreats, loading }) {
  const { lang, t, tRetreat } = useI18n()
  const hostRetreats = retreats.filter((r) => r.host?.slug === slug).map(tRetreat)
  const host = hostRetreats[0]?.host || null

  useEffect(() => {
    if (!host) return
    setPageSeo({
      title: `${host.name} — ${host.title || 'Host'} | Ferahla.`,
      description: host.bio || host.name,
      jsonLd: buildHostJsonLd(host),
    })
  }, [host])

  if (loading) {
    return (
      <div className="container-x pt-10">
        <div className="h-56 animate-pulse rounded-3xl bg-line/50" />
      </div>
    )
  }

  if (!host) {
    return (
      <section className="container-x py-32 text-center">
        <h1 className="text-2xl font-bold">{t.hostProfile.notFoundTitle}</h1>
        <p className="mt-2 text-muted">{t.hostProfile.notFoundText}</p>
        <Link to="/inzivalar" className="btn btn-primary mt-6">{t.hostProfile.backBtn}</Link>
      </section>
    )
  }

  return (
    <article className="container-x pb-16 pt-8">
      <Link to="/inzivalar" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-brand">
        <ArrowLeft className="size-4" aria-hidden="true" /> {t.hostProfile.backAll}
      </Link>

      <header className="card paper mt-6 flex flex-col gap-6 p-6 sm:flex-row sm:items-start sm:p-8">
        {host.avatar_url ? (
          <img src={host.avatar_url} alt={host.name} className="size-28 shrink-0 rounded-full object-cover shadow-soft" />
        ) : (
          <span className="inline-flex size-28 shrink-0 items-center justify-center rounded-full bg-brand-soft text-3xl font-bold text-brand" aria-hidden="true">
            {initials(host.name)}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="eyebrow">{t.hostProfile.eyebrow}</p>
          <h1 className="mt-1 flex flex-wrap items-center gap-2 text-3xl font-bold">
            {host.name}
            <BadgeCheck className="size-6 text-brand" aria-label={t.hostProfile.verifiedAria} />
          </h1>
          <p className="mt-1 text-sm font-medium text-muted">
            {host.title}
            {host.years_experience ? ` · ${t.hostProfile.yearsExp(host.years_experience)}` : ''}
          </p>
          {host.city && (
            <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-muted">
              <MapPin className="size-3.5 text-accent" aria-hidden="true" />
              {host.city}
            </p>
          )}
          {host.bio && <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted" lang={host.hasTranslation ? lang : 'tr'}>{host.bio}</p>}

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {host.specialties?.length > 0 && (
              <div>
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink">
                  <Sparkles className="size-3.5 text-accent" aria-hidden="true" /> {t.hostProfile.specialties}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5" lang={host.hasTranslation ? lang : 'tr'}>
                  {host.specialties.map((s) => (
                    <span key={s} className="chip border-brand/20 bg-brand-soft text-brand">{s}</span>
                  ))}
                </div>
              </div>
            )}
            {host.certifications?.length > 0 && (
              <div>
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink">
                  <Award className="size-3.5 text-brand" aria-hidden="true" /> {t.hostProfile.certifications}
                </p>
                <ul className="mt-2 space-y-1 text-xs text-muted" lang={host.hasTranslation ? lang : 'tr'}>
                  {host.certifications.map((c) => <li key={c}>• {c}</li>)}
                </ul>
              </div>
            )}
          </div>
        </div>
      </header>

      <section className="mt-12" aria-labelledby="host-retreats-title">
        <h2 id="host-retreats-title" className="text-2xl font-bold">
          {t.hostProfile.upcoming(host.name, hostRetreats.length)}
        </h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {hostRetreats.map((r) => <RetreatCard key={r.slug} retreat={r} />)}
        </div>
      </section>
    </article>
  )
}
