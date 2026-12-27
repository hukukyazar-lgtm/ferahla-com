import { useEffect } from 'react'
import { ArrowLeft, Clock, ArrowRight, BookOpen, Info } from 'lucide-react'
import { Link } from '../lib/router'
import { GUIDES } from '../data/guidesData'
import { assetUrl } from '../lib/basePath'
import { setPageSeo } from '../lib/seo'
import RetreatCard from '../components/RetreatCard'
import { useI18n } from '../i18n/i18nContextObj'

export default function Guides({ slug, retreats = [] }) {
  const { lang, meta, t, tGuide } = useI18n()
  const rawArticle = slug ? GUIDES.find((g) => g.slug === slug) : null
  const article = rawArticle ? tGuide(rawArticle) : null

  useEffect(() => {
    if (article) {
      setPageSeo({
        title: `${article.displayTitle} | Ferahla.`,
        description: article.displayExcerpt,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: article.displayTitle,
          description: article.displayExcerpt,
          datePublished: article.publishedAt,
          inLanguage: meta.intlLocale,
          author: { '@type': 'Organization', name: 'Ferahla.' },
        },
      })
    } else {
      setPageSeo({
        title: t.seo.guidesTitle,
        description: t.seo.guidesDesc,
      })
    }
  }, [article, lang, meta.intlLocale, t.seo.guidesTitle, t.seo.guidesDesc])

  if (slug && !article) {
    return (
      <section className="container-x py-28 text-center">
        <h1 className="text-2xl font-bold">{t.guides.notFoundTitle}</h1>
        <p className="mt-2 text-sm text-muted">{t.guides.notFoundText}</p>
        <Link to="/rehber" className="btn btn-primary mt-6">{t.guides.allGuidesBtn}</Link>
      </section>
    )
  }

  if (article) {
    const related = retreats
      .filter((r) => r.region === article.relatedRegion || r.theme === article.relatedTheme)
      .slice(0, 3)

    return (
      <article className="pb-16 pt-8">
        <div className="container-x max-w-3xl">
          <Link to="/rehber" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-brand">
            <ArrowLeft className="size-4" aria-hidden="true" /> {t.guides.backAll}
          </Link>

          <header className="mt-6">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="rounded-full bg-brand-soft px-3 py-1 font-semibold text-brand">{article.displayCategory}</span>
              <span className="inline-flex items-center gap-1 text-muted">
                <Clock className="size-3.5" aria-hidden="true" /> {t.guides.readMin(article.readMinutes)}
              </span>
            </div>
            <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">{article.displayTitle}</h1>
            <p className="mt-4 text-base leading-relaxed text-muted">{article.displayExcerpt}</p>
          </header>

          {lang !== 'tr' && t.guides.turkishOnlyNotice && (
            <p className="mt-5 flex items-start gap-2.5 rounded-2xl border border-brand/20 bg-brand-soft/60 p-4 text-xs leading-relaxed text-brand">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{t.guides.turkishOnlyNotice}</span>
            </p>
          )}

          <div className="mt-6 aspect-[16/9] overflow-hidden rounded-3xl bg-line">
            <img src={assetUrl(article.cover)} alt={article.displayTitle} className="size-full object-cover" />
          </div>

          <div className="mt-8 space-y-6" lang="tr">
            {article.sections.map((s) => (
              <section key={s.heading} className="card p-6">
                <h2 className="text-lg font-semibold">{s.heading}</h2>
                <p className="mt-2.5 text-sm leading-relaxed text-muted">{s.body}</p>
              </section>
            ))}
          </div>
        </div>

        {related.length > 0 && (
          <section className="container-x mt-16" aria-labelledby="related-retreats-title">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow">{t.guides.relatedEyebrow}</p>
                <h2 id="related-retreats-title" className="mt-1 text-2xl font-bold">{t.guides.relatedTitle}</h2>
              </div>
              <Link to="/inzivalar" className="btn btn-outline">{t.guides.seeAll}</Link>
            </div>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => <RetreatCard key={r.slug} retreat={r} />)}
            </div>
          </section>
        )}
      </article>
    )
  }

  return (
    <div className="container-x pb-16 pt-10">
      <header className="max-w-2xl">
        <p className="eyebrow flex items-center gap-1.5">
          <BookOpen className="size-3.5" aria-hidden="true" /> {t.guides.eyebrow}
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{t.guides.title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">{t.guides.subtitle}</p>
      </header>

      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        {GUIDES.map((raw) => {
          const g = tGuide(raw)
          return (
            <Link
              key={g.slug}
              to={`/rehber/${g.slug}`}
              className="card group flex flex-col overflow-hidden transition-all hover:-translate-y-1 hover:shadow-lift"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-line">
                <img src={assetUrl(g.cover)} alt={g.displayTitle} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <span className="absolute left-3 top-3 rounded-full bg-card/95 px-3 py-1 text-xs font-semibold text-brand">{g.displayCategory}</span>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="inline-flex items-center gap-1 text-xs text-muted">
                  <Clock className="size-3.5" aria-hidden="true" /> {t.guides.readMin(g.readMinutes)}
                </p>
                <h2 className="mt-2 text-xl font-semibold leading-snug group-hover:text-brand">{g.displayTitle}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">{g.displayExcerpt}</p>
                <span className="mt-auto inline-flex items-center gap-1 pt-5 text-sm font-semibold text-brand">
                  {t.guides.readMore} <ArrowRight className="size-4" aria-hidden="true" />
                </span>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
