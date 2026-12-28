import { Mail, Phone, MapPin, MessageCircle } from 'lucide-react'
import { Link } from '../lib/router'
import { Logo } from './Header'
import { REGIONS, THEMES } from '../data/fallbackRetreats'
import { useI18n } from '../i18n/i18nContextObj'
import { WHATSAPP_DISPLAY, buildWhatsAppHref } from '../lib/whatsapp'

const CURRENT_YEAR = new Date().getFullYear()

export default function Footer({ onApply }) {
  const { t, tRegion, tTheme } = useI18n()

  return (
    <footer className="mt-24 border-t border-line bg-card">
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
            {t.footer.tagline}
          </p>
          <p className="mt-3 text-xs text-muted">
            {t.footer.evaBefore}
            <a href="https://eva.ist" target="_blank" rel="noreferrer" className="font-semibold text-ink underline decoration-brand/40 underline-offset-2 hover:text-brand">
              eva (eva.ist)
            </a>
            {t.footer.evaAfter}
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold">{t.footer.regions}</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            {REGIONS.map((r) => (
              <li key={r}>
                <Link to={`/inzivalar?bolge=${encodeURIComponent(r)}`} className="hover:text-brand">
                  {tRegion(r)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="sm:col-span-2 lg:col-span-2">
          <h2 className="text-sm font-semibold">{t.footer.themes}</h2>
          <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-muted">
            {THEMES.map((theme) => (
              <li key={theme}>
                <Link to={`/inzivalar?tema=${encodeURIComponent(theme)}`} className="hover:text-brand">
                  {tTheme(theme)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold">{t.footer.contact}</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li className="flex items-center gap-2">
              <Mail className="size-4 shrink-0 text-brand" />
              <a href="mailto:e.asena@ferahla.com" className="hover:text-brand">e.asena@ferahla.com</a>
            </li>
            <li className="flex items-center gap-2">
              <MessageCircle className="size-4 shrink-0 text-brand" />
              <a href={buildWhatsAppHref()} target="_blank" rel="noreferrer" className="hover:text-brand">
                WhatsApp: {WHATSAPP_DISPLAY}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="size-4 shrink-0 text-brand" />
              <span>
                <a href="tel:+902163352193" className="hover:text-brand">0216 335 21 93</a>
                {' · '}
                <a href="tel:+902163352198" className="hover:text-brand">0216 335 21 98</a>
              </span>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-brand" />
              <span>Koşuyolu Mah. İsmail Paşa Sok. No: 76, Kadıköy / İstanbul</span>
            </li>
          </ul>
          <button type="button" onClick={onApply} className="btn btn-outline mt-5">
            {t.footer.apply}
          </button>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="container-x flex flex-col gap-3 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            {t.footer.rightsBefore(CURRENT_YEAR)}
            <a href="https://eva.ist" target="_blank" rel="noreferrer" className="font-medium text-ink hover:text-brand">
              eva (eva.ist)
            </a>
            {t.footer.rightsAfter}
          </p>
          <nav aria-label={t.footer.legalAria} className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Link to="/kunye" className="hover:text-brand">{t.footer.kunye}</Link>
            <Link to="/takvim" className="hover:text-brand">{t.footer.calendar}</Link>
            <Link to="/rehber" className="hover:text-brand">{t.footer.guides}</Link>
            <Link to="/egitmen-ol" className="hover:text-brand">{t.footer.becomeHost}</Link>
            <Link to="/kvkk" className="hover:text-brand">{t.footer.kvkk}</Link>
            <Link to="/kullanim-kosullari" className="hover:text-brand">{t.footer.terms}</Link>
            <Link to="/iptal-iade" className="hover:text-brand">{t.footer.cancel}</Link>
            <Link to="/cerez-politikasi" className="hover:text-brand">{t.footer.cookies}</Link>
            <Link to="/admin" className="text-muted/70 hover:text-brand">{t.footer.admin}</Link>
          </nav>
        </div>
      </div>
    </footer>
  )
}
