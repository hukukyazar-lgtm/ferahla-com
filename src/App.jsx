import { useCallback, useEffect, useRef, useState } from 'react'
import Header from './components/Header'
import Footer from './components/Footer'
import HostApplicationDialog from './components/HostApplicationDialog'
import Home from './pages/Home'
import Explore from './pages/Explore'
import RetreatDetail from './pages/RetreatDetail'
import HostProfile from './pages/HostProfile'
import Legal from './pages/Legal'
import Admin from './pages/Admin'
import NotFound from './pages/NotFound'
import { fetchRetreats } from './lib/api'
import { RouterContext } from './lib/routerContext'
import { FavoritesProvider } from './lib/favorites'
import { stripBase, withBase } from './lib/basePath'

const readLocation = () => ({
  path: stripBase(window.location.pathname),
  search: window.location.search,
  hash: window.location.hash,
})

const LEGAL_ROUTES = {
  '/kvkk': { slug: 'kvkk', title: 'KVKK Aydınlatma Metni' },
  '/kullanim-kosullari': { slug: 'kullanim', title: 'Kullanım Koşulları' },
  '/iptal-iade': { slug: 'iptal', title: 'İptal ve İade Politikası' },
  '/cerez-politikasi': { slug: 'cerez', title: 'Çerez Politikası' },
}

export default function App() {
  const [loc, setLoc] = useState(readLocation)
  const [retreats, setRetreats] = useState([])
  const [source, setSource] = useState(null)
  const [loading, setLoading] = useState(true)
  const hostDialogRef = useRef(null)

  const reloadRetreats = useCallback(() => {
    fetchRetreats().then(({ retreats: next, source: nextSource }) => {
      setRetreats(next)
      setSource(nextSource)
      setLoading(false)
    })
  }, [])

  useEffect(() => {
    let alive = true
    fetchRetreats().then(({ retreats: next, source: nextSource }) => {
      if (!alive) return
      setRetreats(next)
      setSource(nextSource)
      setLoading(false)
    })
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    const onPop = () => setLoc(readLocation())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  // Hash'e kaydır veya sayfa başına dön
  useEffect(() => {
    if (loc.hash) {
      requestAnimationFrame(() => document.getElementById(loc.hash.slice(1))?.scrollIntoView())
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
  }, [loc.path, loc.hash])

  const navigate = useCallback((to, { replace = false } = {}) => {
    const url = new URL(withBase(to), window.location.origin)
    const next = url.pathname + url.search + url.hash
    if (replace) window.history.replaceState(null, '', next)
    else window.history.pushState(null, '', next)
    setLoc(readLocation())
  }, [])

  const openHostDialog = useCallback(() => hostDialogRef.current?.showModal(), [])

  // Sayfa başlığı
  useEffect(() => {
    const base = 'Ferahla.'
    if (loc.path === '/inzivalar') document.title = `İnzivaları Keşfet | ${base}`
    else if (loc.path === '/admin') document.title = `Yönetim Paneli | ${base}`
    else if (LEGAL_ROUTES[loc.path]) document.title = `${LEGAL_ROUTES[loc.path].title} | ${base}`
    else if (loc.path.startsWith('/inziva/')) {
      const r = retreats.find((x) => x.slug === loc.path.split('/')[2])
      document.title = r ? `${r.title} | ${base}` : `İnziva | ${base}`
    } else document.title = `${base} | Türkiye'nin Wellness & İnziva Pazaryeri`
  }, [loc.path, retreats])

  let page
  if (loc.path === '/') page = <Home retreats={retreats} loading={loading} onApply={openHostDialog} />
  else if (loc.path === '/inzivalar')
    page = <Explore retreats={retreats} loading={loading} search={loc.search} />
  else if (loc.path === '/admin')
    page = <Admin onDataChanged={reloadRetreats} />
  else if (LEGAL_ROUTES[loc.path])
    page = <Legal slug={LEGAL_ROUTES[loc.path].slug} />
  else if (loc.path.startsWith('/egitmen/')) {
    const slug = decodeURIComponent(loc.path.split('/')[2] || '')
    page = <HostProfile slug={slug} retreats={retreats} loading={loading} />
  } else if (loc.path.startsWith('/inziva/')) {
    const slug = decodeURIComponent(loc.path.split('/')[2] || '')
    const previewToken = new URLSearchParams(loc.search).get('onizleme')
    page = (
      <RetreatDetail
        slug={slug}
        retreat={retreats.find((r) => r.slug === slug)}
        previewToken={previewToken}
        loading={loading}
        source={source}
        onPublished={reloadRetreats}
      />
    )
  } else page = <NotFound />

  return (
    <RouterContext.Provider value={{ ...loc, navigate }}>
      <FavoritesProvider>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-brand focus:px-4 focus:py-2 focus:text-white">
          İçeriğe geç
        </a>
        <Header onApply={openHostDialog} />
        <main id="main" className="min-h-[70vh] pt-16">
          {page}
        </main>
        <Footer onApply={openHostDialog} source={source} />
        <HostApplicationDialog ref={hostDialogRef} />
      </FavoritesProvider>
    </RouterContext.Provider>
  )
}
