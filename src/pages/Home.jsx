import { useEffect, useState } from 'react'
import {
  Search, MapPin, Sparkles, Clock, Flower2, Wind, MoonStar, Mountain, HeartPulse,
  BookOpen, Palette, WifiOff, Music, Activity, Waves, Utensils, Sailboat, Users, Trees,
  BadgeCheck, ShieldCheck, Wallet, Headset, ArrowRight, Compass, CalendarCheck, Smile,
} from 'lucide-react'
import RetreatCard from '../components/RetreatCard'
import NewsletterBand from '../components/NewsletterBand'
import { Link } from '../lib/router'
import { useRouter } from '../lib/routerContext'
import { assetUrl } from '../lib/basePath'
import { buildHomeJsonLd, setPageSeo } from '../lib/seo'
import { REGIONS, FILTER_REGIONS, THEMES, DURATIONS } from '../data/fallbackRetreats'
import { CATEGORY_CARDS } from '../i18n/taxonomies'
import { useI18n } from '../i18n/i18nContextObj'

const CATEGORY_ICONS = {
  Flower2, Wind, MoonStar, Mountain, HeartPulse,
  BookOpen, Palette, WifiOff, Music, Activity,
  Waves, Utensils, Sailboat, Users, Trees,
}

const TRUST_ICONS = [BadgeCheck, ShieldCheck, Wallet, Headset]
const STEP_ICONS = [Compass, CalendarCheck, Smile]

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
  const { t, tRegion, tTheme, tDuration } = useI18n()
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
      aria-label={t.home.searchAria}
      className="card flex w-full max-w-3xl flex-col gap-1 p-2 sm:flex-row sm:items-center sm:rounded-full"
    >
      <Field id="search-region" icon={MapPin} label={t.home.where} value={q.bolge} onChange={set('bolge')}>
        <option value="">{t.home.allRegions}</option>
        {FILTER_REGIONS.map((r) => <option key={r} value={r}>{tRegion(r)}</option>)}
      </Field>
      <span className="hidden h-8 w-px bg-line sm:block" aria-hidden="true" />
      <Field id="search-theme" icon={Sparkles} label={t.home.focus} value={q.tema} onChange={set('tema')}>
        <option value="">{t.home.allThemes}</option>
        {THEMES.map((theme) => <option key={theme} value={theme}>{tTheme(theme)}</option>)}
      </Field>
      <span className="hidden h-8 w-px bg-line sm:block" aria-hidden="true" />
      <Field id="search-duration" icon={Clock} label={t.home.duration} value={q.sure} onChange={set('sure')}>
        <option value="">{t.home.anyDuration}</option>
        {DURATIONS.map((d) => <option key={d.id} value={d.id}>{tDuration(d.id, d.label)}</option>)}
      </Field>
      <button type="submit" id="search-submit" className="btn btn-primary h-12 px-6 sm:h-14 sm:rounded-full">
        <Search className="size-4" aria-hidden="true" />
        <span>{t.home.searchBtn}</span>
      </button>
    </form>
  )
}

export default function Home({ retreats, loading, onApply, onOpenQuiz }) {
  const { lang, t, tTheme, tThemeDesc, tRegion, tRegionInfo } = useI18n()

  useEffect(() => {
    setPageSeo({
      title: t.seo.homeTitle,
      description: t.seo.homeDesc,
      jsonLd: buildHomeJsonLd(lang),
    })
  }, [lang, t.seo.homeTitle, t.seo.homeDesc])

  const featured = [...retreats]
    .sort((a, b) => Number(Boolean(b.is_real)) - Number(Boolean(a.is_real)) || Number(b.is_featured) - Number(a.is_featured))
    .slice(0, 6)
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
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/85">{t.home.heroEyebrow}</p>
            <h1 className="mt-4 text-4xl font-bold leading-[1.1] text-white sm:text-6xl">
              {t.home.heroTitle1}
              <br />
              {t.home.heroTitle2}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">
              {t.home.heroLead}
            </p>
          </div>
          <div className="mt-9 fade-up" style={{ animationDelay: '120ms' }}>
            <SearchBar />
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/85">
            <span>{t.home.badgeFree}</span>
            <span>{t.home.badgeRegions}</span>
            <span>{t.home.badgeTransparent}</span>
            {onOpenQuiz && (
              <button
                type="button"
                id="open-quiz-btn"
                onClick={onOpenQuiz}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/40 bg-white/15 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur transition-colors hover:bg-white hover:text-brand cursor-pointer"
              >
                <Sparkles className="size-3.5" aria-hidden="true" />
                {t.home.quizCta}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* KATEGORİLER (15 ferahlatıcı kategori) */}
      <section className="container-x pt-20" aria-labelledby="cat-title">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">{t.home.catEyebrow}</p>
            <h2 id="cat-title" className="mt-2 text-2xl font-bold sm:text-3xl">{t.home.catTitle}</h2>
            <p className="mt-1.5 text-sm text-muted">{t.home.catSubtitle}</p>
          </div>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
          {CATEGORY_CARDS.map(({ theme, iconKey, img }, i) => {
            const Icon = CATEGORY_ICONS[iconKey] || Sparkles
            const isLastOdd = i === CATEGORY_CARDS.length - 1
            return (
              <Link
                key={theme}
                to={`/inzivalar?tema=${encodeURIComponent(theme)}`}
                id={`category-${i}`}
                className={`group relative flex flex-col justify-end overflow-hidden rounded-2xl p-3.5 text-white shadow-soft sm:p-4 ${
                  isLastOdd ? 'col-span-2 aspect-[2/1] md:col-span-1 md:aspect-[4/5]' : 'aspect-[4/3] sm:aspect-[4/5]'
                }`}
              >
                <img src={img} alt="" loading="lazy" className="absolute inset-0 -z-10 size-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <span className="absolute inset-0 -z-10 bg-gradient-to-t from-[#1C2522]/85 via-[#1C2522]/25 to-transparent" aria-hidden="true" />
                <span className="mb-auto inline-flex size-8 items-center justify-center rounded-full bg-white/90 text-brand sm:size-9">
                  <Icon className="size-4 sm:size-4.5" aria-hidden="true" />
                </span>
                <span className="text-sm font-semibold leading-tight sm:text-base">{tTheme(theme)}</span>
                <span className="mt-1 line-clamp-2 text-[11px] text-white/85 sm:text-xs">{tThemeDesc(theme)}</span>
                <span className="mt-1.5 text-[11px] font-semibold text-white/90 sm:mt-2 sm:text-xs">
                  {loading ? '…' : t.home.catCount(countBy('theme', theme))} →
                </span>
              </Link>
            )
          })}
        </div>
      </section>

      {/* ÖNE ÇIKANLAR */}
      <section className="container-x pt-20" aria-labelledby="featured-title">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">{t.home.featuredEyebrow}</p>
            <h2 id="featured-title" className="mt-2 text-2xl font-bold sm:text-3xl">{t.home.featuredTitle}</h2>
          </div>
          <Link to="/inzivalar" className="btn btn-outline" id="featured-see-all">
            {t.home.seeAll} <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="card h-[420px] animate-pulse bg-line/40" />)
            : featured.map((r, i) => <RetreatCard key={r.slug} retreat={r} priority={i < 3} />)}
        </div>
      </section>

      {/* GÜVEN BANDI */}
      <section className="mt-20 border-y border-line bg-card paper" aria-label={t.home.whyAria}>
        <div className="container-x grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
          {t.home.trust.map(({ title, text }, i) => {
            const Icon = TRUST_ICONS[i] || BadgeCheck
            return (
              <div key={title} className="flex gap-4">
                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* BÖLGELER */}
      <section id="bolgeler" className="container-x pt-20" aria-labelledby="regions-title">
        <p className="eyebrow">{t.home.regionsEyebrow}</p>
        <h2 id="regions-title" className="mt-2 text-2xl font-bold sm:text-3xl">{t.home.regionsTitle}</h2>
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
                  <span className="block font-semibold">{tRegion(r)}</span>
                  <span className="block text-xs text-muted">{tRegionInfo(r)}</span>
                </span>
              </span>
              <span className="text-sm font-medium text-muted group-hover:text-brand">
                {loading ? '…' : t.home.catCount(countBy('region', r))}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* NASIL ÇALIŞIR */}
      <section id="nasil-calisir" className="container-x pt-20" aria-labelledby="how-title">
        <p className="eyebrow">{t.home.howEyebrow}</p>
        <h2 id="how-title" className="mt-2 text-2xl font-bold sm:text-3xl">{t.home.howTitle}</h2>
        <ol className="mt-8 grid gap-6 md:grid-cols-3">
          {t.home.steps.map(({ title, text }, i) => {
            const Icon = STEP_ICONS[i] || Compass
            return (
              <li key={title} className="card relative p-6">
                <span className="absolute right-5 top-4 text-5xl font-bold text-line" aria-hidden="true">{i + 1}</span>
                <Icon className="size-7 text-brand" aria-hidden="true" />
                <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
              </li>
            )
          })}
        </ol>
      </section>

      {/* EĞİTMEN DAVET */}
      <section className="container-x pt-20" aria-labelledby="host-title">
        <div className="grid overflow-hidden rounded-3xl bg-brand text-white shadow-lift md:grid-cols-2">
          <div className="flex flex-col justify-center p-8 sm:p-12">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F1C9B2]">{t.home.hostEyebrow}</p>
            <h2 id="host-title" className="mt-3 text-2xl font-bold text-white sm:text-3xl">{t.home.hostTitle}</h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/85">
              {t.home.hostText}
            </p>
            <ul className="mt-6 grid gap-2 text-sm text-white/90">
              {t.home.hostBullets.map((b) => <li key={b}>{b}</li>)}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <button type="button" id="host-band-apply" onClick={onApply} className="btn bg-white text-brand hover:bg-page">
                {t.home.hostApply} <ArrowRight className="size-4" aria-hidden="true" />
              </button>
              <Link to="/egitmen-ol" className="btn border border-white/35 text-white hover:bg-white/10">
                {t.home.hostLearnMore}
              </Link>
            </div>
          </div>
          <div className="relative min-h-64">
            <img src={assetUrl('/images/host_invite.webp')} alt={t.home.hostImgAlt} loading="lazy" className="absolute inset-0 size-full object-cover" />
          </div>
        </div>
      </section>

      {/* BÜLTEN */}
      <NewsletterBand />
    </>
  )
}
