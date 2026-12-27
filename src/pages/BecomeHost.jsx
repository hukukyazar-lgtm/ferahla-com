import { useEffect } from 'react'
import { ArrowRight, BadgeCheck, CalendarCheck, ChevronDown, Sparkles, ShieldCheck, Eye } from 'lucide-react'
import { Link } from '../lib/router'
import { assetUrl } from '../lib/basePath'
import { setPageSeo } from '../lib/seo'
import { useI18n } from '../i18n/i18nContextObj'

const BENEFIT_ICONS = [Sparkles, Eye, CalendarCheck, ShieldCheck]

export default function BecomeHost({ onApply }) {
  const { lang, t } = useI18n()

  useEffect(() => {
    setPageSeo({
      title: t.seo.becomeHostTitle,
      description: t.seo.becomeHostDesc,
    })
  }, [lang, t.seo.becomeHostTitle, t.seo.becomeHostDesc])

  return (
    <div className="pb-16">
      <section className="container-x pt-10">
        <div className="grid overflow-hidden rounded-3xl bg-brand text-white shadow-lift lg:grid-cols-2">
          <div className="flex flex-col justify-center p-8 sm:p-12">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F1C9B2]">
              {t.becomeHost.eyebrow}
            </p>
            <h1 className="mt-3 text-3xl font-bold leading-tight text-white sm:text-4xl">
              {t.becomeHost.title}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-white/85 sm:text-base">
              {t.becomeHost.lead}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button type="button" id="become-host-apply" onClick={onApply} className="btn bg-white text-brand hover:bg-page">
                {t.becomeHost.applyBtn} <ArrowRight className="size-4" aria-hidden="true" />
              </button>
              <Link to="/egitmen/elif-aydin" className="btn border border-white/35 text-white hover:bg-white/10">
                {t.becomeHost.sampleBtn}
              </Link>
            </div>
          </div>
          <div className="relative min-h-72">
            <img src={assetUrl('/images/host_invite.webp')} alt={t.becomeHost.imgAlt} className="absolute inset-0 size-full object-cover" />
          </div>
        </div>
      </section>

      <section className="container-x pt-16" aria-labelledby="benefits-title">
        <p className="eyebrow">{t.becomeHost.whyEyebrow}</p>
        <h2 id="benefits-title" className="mt-2 text-2xl font-bold sm:text-3xl">{t.becomeHost.whyTitle}</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {t.becomeHost.benefits.map(({ title, text }, i) => {
            const Icon = BENEFIT_ICONS[i] || Sparkles
            return (
              <div key={title} className="card p-6">
                <span className="inline-flex size-10 items-center justify-center rounded-full bg-brand-soft text-brand">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
              </div>
            )
          })}
        </div>
      </section>

      <section className="container-x pt-16" aria-labelledby="partner-steps-title">
        <div className="card paper p-8 sm:p-10">
          <p className="eyebrow">{t.becomeHost.processEyebrow}</p>
          <h2 id="partner-steps-title" className="mt-2 text-2xl font-bold">{t.becomeHost.processTitle}</h2>
          <ol className="mt-6 grid gap-6 md:grid-cols-3">
            {t.becomeHost.steps.map((s) => (
              <li key={s.num}>
                <p className="text-xs font-bold uppercase tracking-wider text-accent">{s.num}</p>
                <h3 className="mt-1 text-base font-semibold">{s.title}</h3>
                <p className="mt-1.5 text-sm text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-x max-w-3xl pt-16 accordion" aria-labelledby="host-faq-title">
        <div className="flex items-center gap-2">
          <BadgeCheck className="size-5 text-brand" aria-hidden="true" />
          <h2 id="host-faq-title" className="text-2xl font-bold">{t.becomeHost.faqTitle}</h2>
        </div>
        <div className="card mt-5 divide-y divide-line overflow-hidden">
          {t.becomeHost.faqs.map((f) => (
            <details key={f.q}>
              <summary className="flex items-center gap-3 px-5 py-4 text-sm font-semibold hover:bg-page">
                <ChevronDown className="chev size-4 shrink-0 text-brand" aria-hidden="true" />
                <span>{f.q}</span>
              </summary>
              <p className="px-5 pb-5 pl-12 text-sm leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  )
}
