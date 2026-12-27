import { useEffect } from 'react'
import { ArrowLeft, Info } from 'lucide-react'
import { Link } from '../lib/router'
import { setPageSeo } from '../lib/seo'
import { useI18n } from '../i18n/i18nContextObj'

export default function Legal({ slug }) {
  const { t } = useI18n()
  const doc = t.legal.docs[slug] || t.legal.docs.kvkk

  useEffect(() => {
    setPageSeo({
      title: `${doc.title} | Ferahla.`,
      description: doc.sections[0]?.body || doc.title,
    })
  }, [doc])

  return (
    <article className="container-x max-w-3xl pb-16 pt-10">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-brand">
        <ArrowLeft className="size-4" aria-hidden="true" /> {t.legal.backHome}
      </Link>
      <header className="mt-6 border-b border-line pb-6">
        <p className="eyebrow">{doc.eyebrow}</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{doc.title}</h1>
        <p className="mt-2 text-xs text-muted">{t.legal.updatedLabel} {doc.updated}</p>
      </header>
      {t.legal.governingNote && (
        <p className="mt-6 flex items-start gap-2.5 rounded-2xl border border-brand/20 bg-brand-soft/60 p-4 text-xs leading-relaxed text-brand">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{t.legal.governingNote}</span>
        </p>
      )}
      <div className="mt-8 space-y-6">
        {doc.sections.map((s) => (
          <section key={s.heading} className="card p-6">
            <h2 className="text-base font-semibold">{s.heading}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{s.body}</p>
          </section>
        ))}
      </div>
    </article>
  )
}
