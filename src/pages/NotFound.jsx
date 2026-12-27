import { Link } from '../lib/router'
import { useI18n } from '../i18n/i18nContextObj'

export default function NotFound() {
  const { t } = useI18n()
  return (
    <section className="container-x py-32 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-3 text-3xl font-bold">{t.notFound.title}</h1>
      <p className="mt-3 text-muted">{t.notFound.text}</p>
      <Link to="/inzivalar" className="btn btn-primary mt-8">{t.notFound.cta}</Link>
    </section>
  )
}
