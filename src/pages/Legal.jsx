import { ArrowLeft } from 'lucide-react'
import { Link } from '../lib/router'

const DOCS = {
  kunye: {
    eyebrow: 'Kurumsal Künye & Sahiplik',
    title: 'Ferahla.com Künye ve Sahiplik Bilgileri',
    updated: 'Aralık 2026',
    sections: [
      {
        heading: '1. Platform Sahibi ve İşletmecisi',
        body: 'Ferahla.com alan adı ve markası, fikri mülkiyet, projelendirme, dijital marka yönetimi ve danışmanlık alanlarında faaliyet gösteren eva (https://eva.ist) bünyesinde geliştirilmiş olup tüm hakları eva’ya aittir.',
      },
      {
        heading: '2. Merkez Adres',
        body: 'Koşuyolu Mah. İsmail Paşa Sok. No: 76, Kadıköy / İstanbul, Türkiye',
      },
      {
        heading: '3. Resmî İletişim Kanalları',
        body: 'Telefon: +90 216 335 21 93 · +90 216 335 21 98 | E-posta: merhaba@ferahla.com | Kurumsal Web: https://eva.ist',
      },
      {
        heading: '4. Platform Hakkında',
        body: 'Ferahla.com; Türkiye genelindeki seçkin yoga kampları, nefes/detoks programları, sessizlik inzivaları ve longevity buluşmalarını katılımcılarla buluşturan doğrulanmış bir keşif ve ön rezervasyon pazaryeridir.',
      },
    ],
  },
  kvkk: {
    eyebrow: '6698 Sayılı KVKK',
    title: 'KVKK Aydınlatma Metni',
    updated: 'Aralık 2026',
    sections: [
      {
        heading: '1. Veri Sorumlusu',
        body: '6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) uyarınca veri sorumlusu, Ferahla.com platformunun sahibi ve işletmecisi olan eva (eva.ist — Koşuyolu Mah. İsmail Paşa Sok. No: 76, Kadıköy / İstanbul, Tel: +90 216 335 21 93) kuruluşudur. Bu metin, sitemiz üzerinden iletilen ön rezervasyon, eğitmen/tesis başvurusu ve bülten kayıtlarında işlenen veriler hakkında sizi bilgilendirmek için hazırlanmıştır.',
      },
      {
        heading: '2. İşlenen Kişisel Veriler ve Amaçları',
        body: 'Ön rezervasyon formunda paylaştığınız ad-soyad, e-posta, telefon ve beslenme/alerji notu; seçtiğiniz inzivanın kontenjan ve program uygunluğunun teyit edilmesi ve ilgili eğitmen/tesis ile iletişimin sağlanması amacıyla işlenir. Bülten kaydında yalnızca e-posta adresiniz yeni inziva duyuruları için saklanır.',
      },
      {
        heading: '3. Verilerin Aktarımı',
        body: 'Ön rezervasyon talebiniz yalnızca talepte bulunduğunuz inzivanın doğrulanmış eğitmeni veya tesisi ile paylaşılır. Kişisel verileriniz üçüncü taraf reklam ağlarına satılmaz.',
      },
      {
        heading: '4. Haklarınız',
        body: 'KVKK’nın 11. maddesi uyarınca verilerinizin işlenip işlenmediğini öğrenme, düzeltilmesini veya silinmesini talep etme hakkına sahipsiniz. Taleplerinizi merhaba@ferahla.com adresine veya Koşuyolu Mah. İsmail Paşa Sok. No: 76 Kadıköy / İstanbul adresimize iletebilirsiniz.',
      },
    ],
  },
  kullanim: {
    eyebrow: 'Platform Kuralları',
    title: 'Kullanım Koşulları',
    updated: 'Aralık 2026',
    sections: [
      {
        heading: '1. Platformun Rolü ve Sahibi',
        body: 'Ferahla.com, eva (eva.ist — Koşuyolu Mah. İsmail Paşa Sok. No: 76, Kadıköy / İstanbul) tarafından işletilen ve Türkiye’deki bağımsız wellness eğitmenleri, yoga stüdyoları ve butik inziva tesislerini katılımcılarla buluşturan bir keşif ve ön rezervasyon pazaryeridir.',
      },
      {
        heading: '2. Ön Rezervasyon Süreci',
        body: 'Sitemiz üzerinden oluşturulan ön rezervasyonlar ücretsizdir ve bu aşamada ödeme alınmaz. İlgili eğitmen veya tesis 48 saat içinde müsaitliği onaylar; ödeme ve kesin kayıt detayları katılımcıya doğrudan iletilir.',
      },
      {
        heading: '3. Sağlık ve Sorumluluk',
        body: 'Yoga, nefes terapisi, soğuk maruziyet ve doğa yürüyüşü gibi fiziksel veya beslenme odaklı programlara katılmadan önce özel bir sağlık durumunuz varsa hekiminize danışmanız ve ön rezervasyon formunda belirtmeniz önerilir.',
      },
    ],
  },
  iptal: {
    eyebrow: 'Esnek Güvence',
    title: 'İptal ve İade Politikası',
    updated: 'Aralık 2026',
    sections: [
      {
        heading: '1. Ön Rezervasyon Aşamasında Ücretsiz İptal',
        body: 'Kesin ödeme tamamlanmadan önce oluşturduğunuz tüm ön rezervasyon taleplerini hiçbir ücret ödemeden dilediğiniz zaman iptal edebilirsiniz.',
      },
      {
        heading: '2. Kesinleşmiş Kayıtlarda İptal Koşulları',
        body: 'Standart Ferahla iptal çerçevesi: Başlangıç tarihine 14 günden fazla süre kala yapılan iptallerde tam iade, 7–14 gün kala %50 iade veya başka bir tarihe ücretsiz aktarım sunulur. Her inzivanın kendine özel iptal şartı onay aşamasında yazılı olarak paylaşılır.',
      },
      {
        heading: '3. Eğitmen / Tesis Kaynaklı İptal',
        body: 'Hava koşulları veya mücbir sebeplerle programın eğitmen/tesis tarafından iptal edilmesi durumunda katılımcıya tam iade veya eşdeğer bir başka tarihe aktarım hakkı tanınır.',
      },
    ],
  },
  cerez: {
    eyebrow: 'Gizlilik',
    title: 'Çerez Politikası',
    updated: 'Aralık 2026',
    sections: [
      {
        heading: '1. Zorunlu ve Tercih Depolaması',
        body: 'Ferahla.com, favori inzivalarınızı hatırlamak (tarayıcı yerel depolaması) ve yönetim paneli oturum güvenliğini sağlamak için yalnızca işlevsel depolama mekanizmaları kullanır.',
      },
      {
        heading: '2. Üçüncü Taraf Takip Çerezleri',
        body: 'Sitemizde kullanıcıyı farklı siteler arasında izleyen üçüncü taraf reklam çerezleri kullanılmaz. Tarayıcı ayarlarınızdan yerel depolamayı dilediğiniz zaman temizleyebilirsiniz.',
      },
    ],
  },
}

export default function Legal({ slug }) {
  const doc = DOCS[slug] || DOCS.kvkk
  return (
    <article className="container-x max-w-3xl pb-16 pt-10">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-brand">
        <ArrowLeft className="size-4" aria-hidden="true" /> Ana sayfaya dön
      </Link>
      <header className="mt-6 border-b border-line pb-6">
        <p className="eyebrow">{doc.eyebrow}</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{doc.title}</h1>
        <p className="mt-2 text-xs text-muted">Son güncelleme: {doc.updated}</p>
      </header>
      <div className="mt-8 space-y-6">
        {doc.sections.map((s) => (
          <section key={s.heading} className="card p-6">
            <h2 className="text-base font-semibold">{s.heading}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{s.body}</p>
          </section>
        ))}
      </div>
    </article>
  )
}
