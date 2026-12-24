import { useEffect } from 'react'
import { ArrowRight, BadgeCheck, CalendarCheck, ChevronDown, Sparkles, ShieldCheck, Eye } from 'lucide-react'
import { Link } from '../lib/router'
import { assetUrl } from '../lib/basePath'
import { setPageSeo } from '../lib/seo'

const BENEFITS = [
  {
    icon: Sparkles,
    title: '0 ₺ Sabit Ücret',
    text: 'Programını ve eğitmen profilini tamamen ücretsiz yayınla. Katılımcı gelmezse hiçbir ücret ödemezsin.',
  },
  {
    icon: Eye,
    title: 'Özel Taslak Önizleme',
    text: 'İstersen afişini paylaş, sayfanı biz hazırlayalım. Özel linkten inceleyip onayladığında yayına alalım.',
  },
  {
    icon: CalendarCheck,
    title: 'Doğrudan Ön Talep',
    text: 'Ön rezervasyon yapan misafirlerin adı, telefonu, e-postası ve beslenme notu anında sana ulaşır.',
  },
  {
    icon: ShieldCheck,
    title: 'Doğrulanmış Rozet',
    text: 'Sertifikaların ve önceki katılımcı yorumlarınla güvenli, profesyonel bir vitrinde yer al.',
  },
]

const HOST_FAQ = [
  {
    q: 'Listeleme için ne kadar ücret öderim?',
    a: 'Listeleme ve sayfa tasarımı tamamen ücretsizdir. Aylık abonelik veya sabit ilan ücreti yoktur; yalnızca Ferahla üzerinden gelen ve kesinleşen kayıtlardan önceden anlaşılan küçük bir komisyon uygulanır.',
  },
  {
    q: 'Ödemeyi katılımcıdan kim alır?',
    a: 'Misafir sitemizde ücretsiz ön rezervasyon oluşturur. Sen müsaitliği onayladıktan sonra ödeme sürecini doğrudan kendi belirlediğin yöntemle (IBAN / acenta / ödeme linki) tamamlarsın.',
  },
  {
    q: 'Sayfamı hazırlamak için ne göndermem gerekir?',
    a: 'Var olan bir web sayfan, Instagram kamp duyurun veya birkaç cümlelik özet + fotoğraf göndermen yeterli. Taslak sayfanı hazırlayıp onayına sunuyoruz.',
  },
  {
    q: 'Yalnızca butik tesisler mi başvurabilir?',
    a: 'Hayır; hem bağımsız yoga/nefes/meditasyon eğitmenleri hem de inziva gruplarına ev sahipliği yapan butik otel ve kamp alanları başvurabilir.',
  },
]

export default function BecomeHost({ onApply }) {
  useEffect(() => {
    setPageSeo({
      title: 'Eğitmen & Tesis Ol | Ferahla.',
      description: 'Yoga kampını, nefes veya wellness inzivanı sıfır ön maliyetle Ferahla’da yayınla.',
    })
  }, [])

  return (
    <div className="pb-16">
      {/* HERO */}
      <section className="container-x pt-10">
        <div className="grid overflow-hidden rounded-3xl bg-brand text-white shadow-lift lg:grid-cols-2">
          <div className="flex flex-col justify-center p-8 sm:p-12">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F1C9B2]">
              Eğitmenler & İnziva Tesisleri İçin
            </p>
            <h1 className="mt-3 text-3xl font-bold leading-tight text-white sm:text-4xl">
              Kampını sıfır ön maliyetle yeni katılımcılara ulaştır
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-white/85 sm:text-base">
              Sosyal medya algoritmalarında kaybolmadan, gerçekten inziva arayan kitleye özel hazırlanan kamp sayfanla ulaş.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button type="button" id="become-host-apply" onClick={onApply} className="btn bg-white text-brand hover:bg-page">
                Hemen Başvur <ArrowRight className="size-4" aria-hidden="true" />
              </button>
              <Link to="/egitmen/elif-aydin" className="btn border border-white/35 text-white hover:bg-white/10">
                Örnek Eğitmen Profili
              </Link>
            </div>
          </div>
          <div className="relative min-h-72">
            <img src={assetUrl('/images/host_invite.webp')} alt="Doğada yoga eğitmeni" className="absolute inset-0 size-full object-cover" />
          </div>
        </div>
      </section>

      {/* AVANTAJLAR */}
      <section className="container-x pt-16" aria-labelledby="benefits-title">
        <p className="eyebrow">Neden Ferahla?</p>
        <h2 id="benefits-title" className="mt-2 text-2xl font-bold sm:text-3xl">Eğitmen dostu, şeffaf iş birliği</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="card p-6">
              <span className="inline-flex size-10 items-center justify-center rounded-full bg-brand-soft text-brand">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3 ADIMDA SÜREÇ */}
      <section className="container-x pt-16" aria-labelledby="partner-steps-title">
        <div className="card paper p-8 sm:p-10">
          <p className="eyebrow">Süreç</p>
          <h2 id="partner-steps-title" className="mt-2 text-2xl font-bold">3 adımda kampın yayında</h2>
          <ol className="mt-6 grid gap-6 md:grid-cols-3">
            <li>
              <p className="text-xs font-bold uppercase tracking-wider text-accent">1. Adım</p>
              <h3 className="mt-1 text-base font-semibold">Başvur veya link paylaş</h3>
              <p className="mt-1.5 text-sm text-muted">Kısa formu doldur ya da mevcut kamp afişini/linkini paylaş.</p>
            </li>
            <li>
              <p className="text-xs font-bold uppercase tracking-wider text-accent">2. Adım</p>
              <h3 className="mt-1 text-base font-semibold">Taslak sayfanı onayla</h3>
              <p className="mt-1.5 text-sm text-muted">Sana özel önizleme linki gönderelim; tek tıkla onayla veya güncelleme iste.</p>
            </li>
            <li>
              <p className="text-xs font-bold uppercase tracking-wider text-accent">3. Adım</p>
              <h3 className="mt-1 text-base font-semibold">Ön talepleri karşıla</h3>
              <p className="mt-1.5 text-sm text-muted">Gelen ön rezervasyonları doğrudan kesin kayda dönüştür.</p>
            </li>
          </ol>
        </div>
      </section>

      {/* EĞİTMEN SSS */}
      <section className="container-x max-w-3xl pt-16 accordion" aria-labelledby="host-faq-title">
        <div className="flex items-center gap-2">
          <BadgeCheck className="size-5 text-brand" aria-hidden="true" />
          <h2 id="host-faq-title" className="text-2xl font-bold">Sıkça sorulan sorular</h2>
        </div>
        <div className="card mt-5 divide-y divide-line overflow-hidden">
          {HOST_FAQ.map((f) => (
            <details key={f.q}>
              <summary className="flex items-center gap-3 px-5 py-4 text-sm font-semibold hover:bg-page">
                <ChevronDown className="chev size-4 shrink-0 text-brand" aria-hidden="true" />
                <span>{f.q}</span>
              </summary>
              <p className="px-5 pb-5 pl-12 text-sm leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  )
}
