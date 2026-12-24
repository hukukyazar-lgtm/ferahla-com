import { useEffect } from 'react'
import { ArrowLeft, Clock, ArrowRight, BookOpen } from 'lucide-react'
import { Link } from '../lib/router'
import { GUIDES } from '../data/guidesData'
import { assetUrl } from '../lib/basePath'
import { setPageSeo } from '../lib/seo'
import RetreatCard from '../components/RetreatCard'

export default function Guides({ slug, retreats = [] }) {
  const article = slug ? GUIDES.find((g) => g.slug === slug) : null

  useEffect(() => {
    if (article) {
      setPageSeo({
        title: `${article.title} | Ferahla. Rehber`,
        description: article.excerpt,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: article.title,
          description: article.excerpt,
          datePublished: article.publishedAt,
          inLanguage: 'tr-TR',
          author: { '@type': 'Organization', name: 'Ferahla.' },
        },
      })
    } else {
      setPageSeo({
        title: 'İnziva & Wellness Rehberi | Ferahla.',
        description: 'Yoga kampları, sessizlik inzivaları, nefes terapisi ve Türkiye’nin en iyi wellness bölgeleri hakkında rehber yazılar.',
      })
    }
  }, [article])

  if (slug && !article) {
    return (
      <section className="container-x py-28 text-center">
        <h1 className="text-2xl font-bold">Yazı bulunamadı</h1>
        <p className="mt-2 text-sm text-muted">Aradığın rehber yazısı kaldırılmış olabilir.</p>
        <Link to="/rehber" className="btn btn-primary mt-6">Tüm Rehber Yazıları</Link>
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
            <ArrowLeft className="size-4" aria-hidden="true" /> Tüm rehber yazıları
          </Link>

          <header className="mt-6">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="rounded-full bg-brand-soft px-3 py-1 font-semibold text-brand">{article.category}</span>
              <span className="inline-flex items-center gap-1 text-muted">
                <Clock className="size-3.5" aria-hidden="true" /> {article.readMinutes} dk okuma
              </span>
            </div>
            <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">{article.title}</h1>
            <p className="mt-4 text-base leading-relaxed text-muted">{article.excerpt}</p>
          </header>

          <div className="mt-6 aspect-[16/9] overflow-hidden rounded-3xl bg-line">
            <img src={assetUrl(article.cover)} alt={article.title} className="size-full object-cover" />
          </div>

          <div className="mt-8 space-y-6">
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
                <p className="eyebrow">İlgili İnzivalar</p>
                <h2 id="related-retreats-title" className="mt-1 text-2xl font-bold">Sana uygun olabilecek kamplar</h2>
              </div>
              <Link to="/inzivalar" className="btn btn-outline">Tümünü gör</Link>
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
          <BookOpen className="size-3.5" aria-hidden="true" /> Wellness & İnziva Rehberi
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Yola çıkmadan önce bilmen gerekenler</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          İlk yoga kampına hazırlık, sessizlik inzivaları, bölge karşılaştırmaları ve longevity üzerine sade rehberler.
        </p>
      </header>

      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        {GUIDES.map((g) => (
          <Link
            key={g.slug}
            to={`/rehber/${g.slug}`}
            className="card group flex flex-col overflow-hidden transition-all hover:-translate-y-1 hover:shadow-lift"
          >
            <div className="relative aspect-[16/10] overflow-hidden bg-line">
              <img src={assetUrl(g.cover)} alt={g.title} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <span className="absolute left-3 top-3 rounded-full bg-card/95 px-3 py-1 text-xs font-semibold text-brand">{g.category}</span>
            </div>
            <div className="flex flex-1 flex-col p-6">
              <p className="inline-flex items-center gap-1 text-xs text-muted">
                <Clock className="size-3.5" aria-hidden="true" /> {g.readMinutes} dk okuma
              </p>
              <h2 className="mt-2 text-xl font-semibold leading-snug group-hover:text-brand">{g.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{g.excerpt}</p>
              <span className="mt-auto inline-flex items-center gap-1 pt-5 text-sm font-semibold text-brand">
                Yazıyı oku <ArrowRight className="size-4" aria-hidden="true" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
