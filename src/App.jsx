import { useCallback, useEffect, useRef, useState } from 'react'
import Header from './components/Header'
import Footer from './components/Footer'
import HostApplicationDialog from './components/HostApplicationDialog'
import Home from './pages/Home'
import Explore from './pages/Explore'
import RetreatDetail from './pages/RetreatDetail'
import NotFound from './pages/NotFound'
import { fetchRetreats } from './lib/api'
import { RouterContext } from './lib/routerContext'
import { stripBase, withBase } from './lib/basePath'

const readLocation = () => ({
  path: stripBase(window.location.pathname),
  search: window.location.search,
  hash: window.location.hash,
})

export default function App() {
  const [loc, setLoc] = useState(readLocation)
  const [retreats, setRetreats] = useState([])
  const [source, setSource] = useState(null)
  const [loading, setLoading] = useState(true)
  const hostDialogRef = useRef(null)

  useEffect(() => {
    let alive = true
    fetchRetreats().then(({ retreats, source }) => {
      if (!alive) return
      setRetreats(retreats)
      setSource(source)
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
    else if (loc.path.startsWith('/inziva/')) {
      const r = retreats.find((x) => x.slug === loc.path.split('/')[2])
      document.title = r ? `${r.title} | ${base}` : `İnziva | ${base}`
    } else document.title = `${base} | Türkiye'nin Wellness & İnziva Pazaryeri`
  }, [loc.path, retreats])

  let page
  if (loc.path === '/') page = <Home retreats={retreats} loading={loading} onApply={openHostDialog} />
  else if (loc.path === '/inzivalar')
    page = <Explore retreats={retreats} loading={loading} search={loc.search} />
  else if (loc.path.startsWith('/inziva/')) {
    const slug = decodeURIComponent(loc.path.split('/')[2] || '')
    page = <RetreatDetail retreat={retreats.find((r) => r.slug === slug)} loading={loading} source={source} />
  } else page = <NotFound />

  return (
    <RouterContext.Provider value={{ ...loc, navigate }}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-brand focus:px-4 focus:py-2 focus:text-white">
        İçeriğe geç
      </a>
      <Header onApply={openHostDialog} />
      <main id="main" className="min-h-[70vh] pt-16">
        {page}
      </main>
      <Footer onApply={openHostDialog} source={source} />
      <HostApplicationDialog ref={hostDialogRef} />
    </RouterContext.Provider>
  )
}
