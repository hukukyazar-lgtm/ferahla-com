import { useEffect, useState } from 'react'
import {
  Search, MapPin, Sparkles, Clock, Flower2, Wind, MoonStar, Mountain, HeartPulse,
  BadgeCheck, ShieldCheck, Wallet, Headset, ArrowRight, Compass, CalendarCheck, Smile,
} from 'lucide-react'
import RetreatCard from '../components/RetreatCard'
import NewsletterBand from '../components/NewsletterBand'
import { Link } from '../lib/router'
import { useRouter } from '../lib/routerContext'
import { assetUrl } from '../lib/basePath'
import { buildHomeJsonLd, setPageSeo } from '../lib/seo'
import { REGIONS, THEMES, DURATIONS } from '../data/fallbackRetreats'

const CATEGORIES = [
  { theme: 'Yoga & Meditasyon', icon: Flower2, img: assetUrl('/images/retreat_kas_yoga.webp'), text: 'Doğada akış, denge ve dinginlik' },
  { theme: 'Nefes & Detoks', icon: Wind, img: assetUrl('/images/retreat_breathwork.webp'), text: 'Nefes terapisi ve bedensel arınma' },
  { theme: 'Sessizlik İnzivası', icon: MoonStar, img: assetUrl('/images/retreat_kapadokya_silence.webp'), text: 'Zihnin gürültüsünü kıs' },
  { theme: 'Doğa & Yürüyüş', icon: Mountain, img: assetUrl('/images/retreat_sile_forest.webp'), text: 'Patikalar, ormanlar, koylar' },
  { theme: 'Longevity', icon: HeartPulse, img: assetUrl('/images/retreat_urla_longevity.webp'), text: 'Uzun ve sağlıklı yaşam bilimi' },
]

const REGION_INFO = {
  'Kazdağları': 'Oksijen deposu ormanlar',
  'Bodrum / Muğla': 'Ege’nin beyaz taş evleri',
  'Antalya / Kaş': 'Turkuaz koylar ve Likya',
  'Şile / Sapanca': 'İstanbul’a en yakın kaçış',
  'Kapadokya': 'Peri bacaları ve sessizlik',
  'Urla': 'Bağlar ve zeytinlikler',
}

const TRUST = [
  { icon: BadgeCheck, title: 'Doğrulanmış Eğitmenler', text: 'Her eğitmen ve tesis sertifika, deneyim ve yerinde ziyaretle onaylanır.' },
  { icon: ShieldCheck, title: 'Ücretsiz Ön Rezervasyon', text: 'Yerini ödeme yapmadan ayırt; onay gelince güvenle tamamla.' },
  { icon: Wallet, title: 'Şeffaf TL Fiyatlar', text: 'Konaklama, yemek ve programlar dahil; sürpriz ek ücret yok.' },
  { icon: Headset, title: 'Türkçe Destek', text: 'Sorularına wellness danışmanlarımız hafta içi her gün yanıt verir.' },
]

const STEPS = [
  { icon: Compass, title: 'Keşfet', text: 'Bölge, tema, süre ve bütçene göre filtrele; programları ve eğitmenleri karşılaştır.' },
  { icon: CalendarCheck, title: 'Ön rezervasyon yap', text: 'Oda tipini ve kişi sayısını seç, formu doldur. Bu aşamada ödeme alınmaz.' },
  { icon: Smile, title: 'Ferahla', text: 'Eğitmen 48 saat içinde onaylar; ödeme ve detaylar sana iletilir. Gerisi sadece nefes.' },
]

function Field({ id, icon: Icon, label, value, onChange, children }) {
return (
  <div className="relative flex-1 rounded-2xl px-4 py-2.5 transition-colors hover:bg-page focus-within:bg-page">
    <label htmlFor={id} className="flex items-center gap-1.5 text-xs font-semibold text-ink">
      <Icon className="size-3.5 text-accent" aria-hidden="true" />
      {label}
    </label>
    <select
      id={id}
      value={value}
      onChange={onChange}
      className="mt-0.5 w-full cursor-pointer appearance-none bg-transparent text-sm text-muted outline-none"
    >
      {children}
    </select>
  </div>
)
}

function SearchBar() {
  const { navigate } = useRouter()
  const [q, setQ] = useState({ bolge: '', tema: '', sure: '' })
  const set = (k) => (e) => setQ((s) => ({ ...s, [k]: e.target.value }))

  const submit = (e) => {
    e.preventDefault()
    const p = new URLSearchParams()
    Object.entries(q).forEach(([k, v]) => v && p.set(k, v))
    navigate(`/inzivalar${p.toString() ? `?${p}` : ''}`)
  }

  return (
    <form
      onSubmit={submit}
      role="search"
      aria-label="İnziva ara"
      className="card flex w-full max-w-3xl flex-col gap-1 p-2 sm:flex-row sm:items-center sm:rounded-full"
    >
      <Field id="search-region" icon={MapPin} label="Nerede?" value={q.bolge} onChange={set('bolge')}>
        <option value="">Tüm bölgeler</option>
        {REGIONS.map((r) => <option key={r}>{r}</option>)}
      </Field>
      <span className="hidden h-8 w-px bg-line sm:block" aria-hidden="true" />
      <Field id="search-theme" icon={Sparkles} label="Odak" value={q.tema} onChange={set('tema')}>
        <option value="">Tüm temalar</option>
        {THEMES.map((t) => <option key={t}>{t}</option>)}
      </Field>
      <span className="hidden h-8 w-px bg-line sm:block" aria-hidden="true" />
      <Field id="search-duration" icon={Clock} label="Süre" value={q.sure} onChange={set('sure')}>
        <option value="">Fark etmez</option>
        {DURATIONS.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
      </Field>
      <button type="submit" id="search-submit" className="btn btn-primary h-12 px-6 sm:h-14 sm:rounded-full">
        <Search className="size-4" aria-hidden="true" />
        <span>Ara</span>
      </button>
    </form>
  )
}

export default function Home({ retreats, loading, onApply, onOpenQuiz }) {
  useEffect(() => {
    setPageSeo({
      title: "Ferahla. | Türkiye'nin Wellness & İnziva Pazaryeri",
      description:
        "Kazdağları'ndan Kaş'a, Kapadokya'dan Urla'ya; yoga kampları, nefes & detoks, sessizlik ve longevity inzivalarını keşfet, karşılaştır ve güvenle ön rezervasyon yap.",
      jsonLd: buildHomeJsonLd(),
    })
  }, [])

  const featured = (retreats.some((r) => r.is_featured) ? retreats.filter((r) => r.is_featured) : retreats).slice(0, 6)
  const countBy = (key, val) => retreats.filter((r) => r[key] === val).length

  return (
    <>
      {/* HERO */}
      <section className="relative -mt-16 flex min-h-[640px] items-end overflow-hidden pb-16 pt-32 sm:min-h-[720px] sm:items-center sm:pb-24">
        <img
          src={assetUrl('/images/hero_kazdaglari.webp')}
          alt=""
          fetchPriority="high"
          className="absolute inset-0 -z-10 size-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#1C2522]/45 via-[#1C2522]/25 to-[#1C2522]/65" aria-hidden="true" />
        <div className="container-x">
          <div className="max-w-3xl fade-up">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/85">Türkiye’nin wellness & inziva pazaryeri</p>
            <h1 className="mt-4 text-4xl font-bold leading-[1.1] text-white sm:text-6xl">
              Doğada nefes al,
              <br />
              kendine dön.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">
              Kazdağları’ndan Kaş’a, Kapadokya’dan Urla’ya; doğrulanmış eğitmenlerle yoga kampları, nefes & detoks ve longevity inzivaları.
            </p>
          </div>
          <div className="mt-9 fade-up" style={{ animationDelay: '120ms' }}>
            <SearchBar />
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/85">
            <span>✓ Ön rezervasyon ücretsiz</span>
            <span>✓ 6 bölgede seçkin tesisler</span>
            <span>✓ Şeffaf TL fiyat</span>
            {onOpenQuiz && (
              <button
                type="button"
                id="open-quiz-btn"
                onClick={onOpenQuiz}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/40 bg-white/15 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur transition-colors hover:bg-white hover:text-brand cursor-pointer"
              >
                <Sparkles className="size-3.5" aria-hidden="true" />
                Kararsız mısın? 4 Soruda İnzivanı Bul →
              </button>
            )}
          </div>
        </div>
      </section>

      {/* KATEGORİLER */}
      <section className="container-x pt-20" aria-labelledby="cat-title">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Odak noktanı seç</p>
            <h2 id="cat-title" className="mt-2 text-2xl font-bold sm:text-3xl">Neye ihtiyacın var?</h2>
          </div>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {CATEGORIES.map(({ theme, icon: Icon, img, text }, i) => (
            <Link
              key={theme}
              to={`/inzivalar?tema=${encodeURIComponent(theme)}`}
              id={`category-${i}`}
              className={`group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-2xl p-4 text-white shadow-soft ${i === 4 ? 'col-span-2 aspect-[8/5] md:col-span-1 md:aspect-[4/5]' : ''}`}
            >
              <img src={img} alt="" loading="lazy" className="absolute inset-0 -z-10 size-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <span className="absolute inset-0 -z-10 bg-gradient-to-t from-[#1C2522]/85 via-[#1C2522]/20 to-transparent" aria-hidden="true" />
              <span className="mb-auto inline-flex size-9 items-center justify-center rounded-full bg-white/90 text-brand">
                <Icon className="size-4.5" aria-hidden="true" />
              </span>
              <span className="text-base font-semibold leading-tight">{theme}</span>
              <span className="mt-1 text-xs text-white/80">{text}</span>
              <span className="mt-2 text-xs font-semibold text-white/90">
                {loading ? '…' : `${countBy('theme', theme)} inziva`} →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ÖNE ÇIKANLAR */}
      <section className="container-x pt-20" aria-labelledby="featured-title">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Editörün seçimi</p>
            <h2 id="featured-title" className="mt-2 text-2xl font-bold sm:text-3xl">Öne çıkan inzivalar</h2>
          </div>
          <Link to="/inzivalar" className="btn btn-outline" id="featured-see-all">
            Tümünü gör <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="card h-[420px] animate-pulse bg-line/40" />)
            : featured.map((r, i) => <RetreatCard key={r.slug} retreat={r} priority={i < 3} />)}
        </div>
      </section>

      {/* GÜVEN BANDI */}
      <section className="mt-20 border-y border-line bg-card paper" aria-label="Neden Ferahla">
        <div className="container-x grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex gap-4">
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-sm font-semibold">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* BÖLGELER */}
      <section id="bolgeler" className="container-x pt-20" aria-labelledby="regions-title">
        <p className="eyebrow">Bölgeler</p>
        <h2 id="regions-title" className="mt-2 text-2xl font-bold sm:text-3xl">Türkiye’nin en huzurlu köşeleri</h2>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {REGIONS.map((r) => (
            <Link
              key={r}
              to={`/inzivalar?bolge=${encodeURIComponent(r)}`}
              className="group card flex items-center justify-between gap-4 px-5 py-4 transition-all hover:border-brand/40 hover:shadow-lift"
            >
              <span className="flex items-center gap-3">
                <span className="inline-flex size-10 items-center justify-center rounded-full bg-accent-soft text-accent">
                  <MapPin className="size-4.5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-semibold">{r}</span>
                  <span className="block text-xs text-muted">{REGION_INFO[r]}</span>
                </span>
              </span>
              <span className="text-sm font-medium text-muted group-hover:text-brand">
                {loading ? '…' : countBy('region', r)} inziva
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* NASIL ÇALIŞIR */}
      <section id="nasil-calisir" className="container-x pt-20" aria-labelledby="how-title">
        <p className="eyebrow">Nasıl çalışır?</p>
        <h2 id="how-title" className="mt-2 text-2xl font-bold sm:text-3xl">Üç adımda inzivana hazırsın</h2>
        <ol className="mt-8 grid gap-6 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="card relative p-6">
              <span className="absolute right-5 top-4 text-5xl font-bold text-line" aria-hidden="true">{i + 1}</span>
              <Icon className="size-7 text-brand" aria-hidden="true" />
              <h3 className="mt-4 text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* EĞİTMEN DAVET */}
      <section className="container-x pt-20" aria-labelledby="host-title">
        <div className="grid overflow-hidden rounded-3xl bg-brand text-white shadow-lift md:grid-cols-2">
          <div className="flex flex-col justify-center p-8 sm:p-12">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F1C9B2]">Eğitmenler & tesisler için</p>
            <h2 id="host-title" className="mt-3 text-2xl font-bold text-white sm:text-3xl">İnzivanı binlerce wellness tutkununa ulaştır</h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/85">
              Programını ücretsiz listele, rezervasyonlarını tek panelden yönet. Komisyon yalnızca onaylanan rezervasyonlardan alınır.
            </p>
            <ul className="mt-6 grid gap-2 text-sm text-white/90">
              <li>✓ Ücretsiz listeleme ve profesyonel sayfa</li>
              <li>✓ Doğrulanmış eğitmen rozeti</li>
              <li>✓ Türkiye geneli pazarlama desteği</li>
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <button type="button" id="host-band-apply" onClick={onApply} className="btn bg-white text-brand hover:bg-page">
                Hemen Başvur <ArrowRight className="size-4" aria-hidden="true" />
              </button>
              <Link to="/egitmen-ol" className="btn border border-white/35 text-white hover:bg-white/10">
                Detaylı Bilgi
              </Link>
            </div>
          </div>
          <div className="relative min-h-64">
            <img src={assetUrl('/images/host_invite.webp')} alt="Doğada yoga eğitmeni" loading="lazy" className="absolute inset-0 size-full object-cover" />
          </div>
        </div>
      </section>
      {/* BÜLTEN */}
      <NewsletterBand />
    </>
  )
}
