import { Mail, Phone, MapPin } from 'lucide-react'
import { Link } from '../lib/router'
import { Logo } from './Header'
import { REGIONS, THEMES } from '../data/fallbackRetreats'

const CURRENT_YEAR = new Date().getFullYear()

export default function Footer({ onApply }) {
  return (
    <footer className="mt-24 border-t border-line bg-card">
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
            Türkiye’nin doğasında yoga, nefes, sessizlik ve longevity inzivalarını bir araya getiren pazaryeri.
          </p>
          <p className="mt-3 text-xs text-muted">
            Ferahla.com,{' '}
            <a href="https://eva.ist" target="_blank" rel="noreferrer" className="font-semibold text-ink underline decoration-brand/40 underline-offset-2 hover:text-brand">
              eva (eva.ist)
            </a>{' '}
            bünyesinde geliştirilen ve işletilen bir platformdur.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Bölgeler</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            {REGIONS.map((r) => (
              <li key={r}>
                <Link to={`/inzivalar?bolge=${encodeURIComponent(r)}`} className="hover:text-brand">
                  {r}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Temalar</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            {THEMES.map((t) => (
              <li key={t}>
                <Link to={`/inzivalar?tema=${encodeURIComponent(t)}`} className="hover:text-brand">
                  {t}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold">İletişim & Künye</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li className="flex items-center gap-2">
              <Mail className="size-4 shrink-0 text-brand" />
              <a href="mailto:merhaba@ferahla.com" className="hover:text-brand">merhaba@ferahla.com</a>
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
            Eğitmen / Tesis Başvurusu
          </button>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-x flex flex-col gap-3 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {CURRENT_YEAR} Ferahla. —{' '}
            <a href="https://eva.ist" target="_blank" rel="noreferrer" className="font-medium text-ink hover:text-brand">
              eva (eva.ist)
            </a>{' '}
            kuruluşudur. Tüm hakları saklıdır.
          </p>
          <nav aria-label="Yasal bağlantılar" className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Link to="/kunye" className="hover:text-brand">Künye & Sahiplik</Link>
            <Link to="/takvim" className="hover:text-brand">Takvim</Link>
            <Link to="/rehber" className="hover:text-brand">Rehber</Link>
            <Link to="/egitmen-ol" className="hover:text-brand">Eğitmen Ol</Link>
            <Link to="/kvkk" className="hover:text-brand">KVKK Aydınlatma Metni</Link>
            <Link to="/kullanim-kosullari" className="hover:text-brand">Kullanım Koşulları</Link>
            <Link to="/iptal-iade" className="hover:text-brand">İptal & İade</Link>
            <Link to="/cerez-politikasi" className="hover:text-brand">Çerez Politikası</Link>
            <Link to="/admin" className="text-muted/70 hover:text-brand">Yönetim</Link>
          </nav>
        </div>
      </div>
    </footer>
  )
}
