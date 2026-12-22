import { Link } from '../lib/router'

export default function NotFound() {
  return (
    <section className="container-x py-32 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-3 text-3xl font-bold">Bu sayfa biraz inzivaya çekilmiş</h1>
      <p className="mt-3 text-muted">Aradığın sayfayı bulamadık. İnzivaları keşfetmeye ne dersin?</p>
      <Link to="/inzivalar" className="btn btn-primary mt-8">İnzivaları Keşfet</Link>
    </section>
  )
}
