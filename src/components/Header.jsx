import { useEffect, useState } from 'react'
import { Menu, X, Heart } from 'lucide-react'
import { Link } from '../lib/router'
import { useRouter } from '../lib/routerContext'
import { useFavorites } from '../lib/favoritesContext'
import { useI18n } from '../i18n/i18nContextObj'
import { LANG_META, SUPPORTED_LANGS, localizePath } from '../i18n/config'

export function Logo({ className = '' }) {
  return (
    <span className={`text-2xl font-bold tracking-tight text-brand ${className}`}>
      Ferahla<span className="text-accent">.</span>
    </span>
  )
}

export default function Header({ onApply }) {
  const { path, search, hash } = useRouter()
  const { favorites } = useFavorites()
  const { lang, t } = useI18n()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const navItems = [
    { to: '/inzivalar', id: 'nav-inzivalar', label: t.header.retreats },
    { to: '/takvim', id: 'nav-takvim', label: t.header.calendar },
    { to: '/rehber', id: 'nav-rehber', label: t.header.guides },
    { to: '/#bolgeler', id: 'nav-bolgeler', label: t.header.regions },
    { to: '/#nasil-calisir', id: 'nav-nasil', label: t.header.howItWorks },
  ]

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const currentSuffix = `${path}${search || ''}${hash || ''}`

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
        scrolled || open ? 'border-line bg-page/90 backdrop-blur-md' : 'border-transparent bg-page/70 backdrop-blur-sm'
      }`}
    >
      <div className="container-x flex h-16 items-center justify-between gap-2 sm:gap-4">
        <Link to="/" aria-label={t.header.homeAria} id="nav-logo" onClick={() => setOpen(false)} className="shrink-0">
          <Logo />
        </Link>

        <nav aria-label={t.header.navAria} className="hidden items-center gap-0.5 lg:flex">
          {navItems.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              id={n.id}
              aria-current={path === n.to ? 'page' : undefined}
              className={`rounded-full px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors hover:text-brand ${
                path === n.to ? 'bg-brand-soft/70 text-brand' : 'text-muted'
              }`}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div
            role="group"
            aria-label={t.header.langLabel}
            className="inline-flex items-center rounded-full border border-line bg-card/90 p-0.5 text-[11px] font-semibold"
          >
            {SUPPORTED_LANGS.map((code) => {
              const active = lang === code
              return (
                <Link
                  key={code}
                  raw
                  to={localizePath(currentSuffix, code)}
                  id={`lang-switch-${code}`}
                  hrefLang={code}
                  aria-current={active ? 'true' : undefined}
                  aria-label={LANG_META[code].name}
                  className={`inline-flex min-h-7 min-w-7 items-center justify-center rounded-full px-1.5 transition-colors sm:px-2 ${
                    active ? 'bg-brand text-white' : 'text-muted hover:text-brand'
                  }`}
                >
                  {LANG_META[code].label}
                </Link>
              )
            })}
          </div>

          <Link
            to="/inzivalar?favori=1"
            id="nav-favorites"
            aria-label={t.header.favoritesAria(favorites.length)}
            className="btn btn-ghost relative px-2.5 sm:px-3"
          >
            <Heart className={`size-4.5 ${favorites.length > 0 ? 'fill-accent text-accent' : ''}`} aria-hidden="true" />
            {favorites.length > 0 && (
              <span className="text-xs font-semibold text-ink tabular-nums">{favorites.length}</span>
            )}
          </Link>

          <button type="button" id="nav-host-apply" onClick={onApply} className="btn btn-primary hidden xl:inline-flex">
            {t.header.hostApply}
          </button>

          <button
            type="button"
            className="btn btn-ghost px-2.5 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.header.closeMenu : t.header.openMenu}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label={t.header.mobileNavAria} className="container-x flex flex-col gap-1 pb-4 lg:hidden fade-up">
          {navItems.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              aria-current={path === n.to ? 'page' : undefined}
              onClick={() => setOpen(false)}
              className={`rounded-xl px-3 py-3 text-base font-medium hover:bg-brand-soft ${
                path === n.to ? 'bg-brand-soft/70 text-brand' : 'text-ink'
              }`}
            >
              {n.label}
            </Link>
          ))}
          <div className="mt-2 grid grid-cols-2 gap-2 border-t border-line pt-3">
            {SUPPORTED_LANGS.map((code) => (
              <Link
                key={code}
                raw
                to={localizePath(currentSuffix, code)}
                hrefLang={code}
                onClick={() => setOpen(false)}
                className={`rounded-xl border px-3 py-2 text-center text-sm font-medium transition-colors ${
                  lang === code ? 'border-brand bg-brand text-white' : 'border-line bg-card text-ink hover:border-brand'
                }`}
              >
                {LANG_META[code].label} · {LANG_META[code].name}
              </Link>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setOpen(false)
              onApply()
            }}
            className="btn btn-primary mt-2 w-full"
          >
            {t.header.hostApply}
          </button>
        </nav>
      )}
    </header>
  )
}
