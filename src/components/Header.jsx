import { useEffect, useState } from 'react'
import { Menu, X, Heart } from 'lucide-react'
import { Link } from '../lib/router'
import { useRouter } from '../lib/routerContext'
import { useFavorites } from '../lib/favoritesContext'

export function Logo({ className = '' }) {
  return (
    <span className={`text-2xl font-bold tracking-tight text-brand ${className}`}>
      Ferahla<span className="text-accent">.</span>
    </span>
  )
}

const NAV = [
  { to: '/inzivalar', label: 'İnzivalar' },
  { to: '/takvim', label: 'Takvim' },
  { to: '/rehber', label: 'Rehber' },
  { to: '/#bolgeler', label: 'Bölgeler' },
  { to: '/#nasil-calisir', label: 'Nasıl Çalışır?' },
]

export default function Header({ onApply }) {
  const { path } = useRouter()
  const { favorites } = useFavorites()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
        scrolled || open ? 'border-line bg-page/90 backdrop-blur-md' : 'border-transparent bg-page/70 backdrop-blur-sm'
      }`}
    >
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Link to="/" aria-label="Ferahla ana sayfa" id="nav-logo" onClick={() => setOpen(false)}>
          <Logo />
        </Link>

        <nav aria-label="Ana menü" className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              id={`nav-${n.label.toLowerCase().replace(/[^a-zçğıöşü]/g, '')}`}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors hover:text-brand ${
                path === n.to ? 'text-brand' : 'text-muted'
              }`}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/inzivalar?favori=1"
            id="nav-favorites"
            aria-label={`Favorilerim (${favorites.length})`}
            className="btn btn-ghost relative px-3"
          >
            <Heart className={`size-4.5 ${favorites.length > 0 ? 'fill-accent text-accent' : ''}`} aria-hidden="true" />
            {favorites.length > 0 && (
              <span className="text-xs font-semibold text-ink tabular-nums">{favorites.length}</span>
            )}
          </Link>
          <button type="button" id="nav-host-apply" onClick={onApply} className="btn btn-primary hidden sm:inline-flex">
            Eğitmen / Tesis Başvurusu
          </button>
          <button
            type="button"
            className="btn btn-ghost px-3 md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Menüyü kapat' : 'Menüyü aç'}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label="Mobil menü" className="container-x flex flex-col gap-1 pb-4 md:hidden fade-up">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              onClick={() => setOpen(false)}
              className="rounded-xl px-3 py-3 text-base font-medium text-ink hover:bg-brand-soft"
            >
              {n.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={() => {
              setOpen(false)
              onApply()
            }}
            className="btn btn-primary mt-2 w-full sm:hidden"
          >
            Eğitmen / Tesis Başvurusu
          </button>
        </nav>
      )}
    </header>
  )
}
