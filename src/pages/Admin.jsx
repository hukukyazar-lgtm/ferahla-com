import { useCallback, useEffect, useState } from 'react'
import {
  LogOut, Plus, Pencil, Trash2, Eye, EyeOff, Upload, LoaderCircle, Check, X,
  MessageCircle, Phone, Mail, RefreshCw, Copy, Lock, Star, Link2,
} from 'lucide-react'
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient'
import {
  fetchAdminDashboard, saveRetreat, deleteRetreat, saveHost, deleteHost,
  updateBookingStatus, updateApplicationStatus, uploadRetreatImage,
  updateReviewPublished, deleteReview,
} from '../lib/api'
import { ADMIN_REGIONS, THEMES } from '../data/fallbackRetreats'
import { formatTL } from '../lib/format'
import { assetUrl, withBase } from '../lib/basePath'

const slugify = (text) =>
  text
    .toLocaleLowerCase('tr-TR')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const EMPTY_FORM = {
  id: null,
  title: '',
  slug: '',
  region: ADMIN_REGIONS[0],
  location: '',
  theme: THEMES[0],
  host_id: '',
  start_date: '2027-04-15',
  duration_days: 3,
  price_shared: 12000,
  price_single: 16000,
  capacity: 12,
  spots_left: 12,
  level: 'Her Seviye (Başlangıç dostu)',
  transport_note: '',
  summary: '',
  description: '',
  cover_url: '/images/hero_kazdaglari.webp',
  diets: ['Vejetaryen'],
  room_types: ['Paylaşımlı Oda', 'Tek Kişilik Oda'],
  includes_text: 'Konaklama\nGünde 3 öğün yemek\nGünlük yoga ve meditasyon seansları',
  excludes_text: 'Ulaşım / uçak bileti\nKişisel harcamalar',
  is_featured: false,
  is_published: true,
}

const BOOKING_STATUS = {
  pending: { label: 'Bekliyor', cls: 'bg-accent-soft text-accent' },
  confirmed: { label: 'Onaylandı', cls: 'bg-brand-soft text-brand' },
  cancelled: { label: 'İptal', cls: 'bg-line text-muted' },
}

const APP_STATUS = {
  new: { label: 'Yeni', cls: 'bg-accent-soft text-accent' },
  reviewing: { label: 'İnceleniyor', cls: 'bg-page text-ink border border-line' },
  approved: { label: 'Onaylandı', cls: 'bg-brand-soft text-brand' },
  rejected: { label: 'Reddedildi', cls: 'bg-line text-muted' },
}

function AuthView({ onSignedIn }) {
  const [mode, setMode] = useState('login') // login | signup
  const [email, setEmail] = useState('hukukyazar@gmail.com')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState({ type: '', text: '' })

  async function submit(e) {
    e.preventDefault()
    if (!supabase) return
    setBusy(true)
    setMsg({ type: '', text: '' })
    if (mode === 'login') {
      const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
      if (error) setMsg({ type: 'error', text: 'Giriş başarısız: E-posta veya şifre hatalı.' })
      else onSignedIn(data.session)
    } else {
      const { data, error } = await supabase.auth.signUp({ email: email.trim(), password })
      if (error) setMsg({ type: 'error', text: error.message })
      else if (data.session) onSignedIn(data.session)
      else setMsg({ type: 'ok', text: 'Hesap oluşturuldu! E-postana gelen onay linkine tıklayıp giriş yapabilirsin.' })
    }
    setBusy(false)
  }

  return (
    <section className="container-x max-w-md py-16">
      <div className="card p-6 sm:p-8">
        <div className="flex items-center gap-2 text-brand">
          <Lock className="size-5" aria-hidden="true" />
          <p className="eyebrow">Ferahla Yönetim</p>
        </div>
        <h1 className="mt-2 text-2xl font-bold">{mode === 'login' ? 'Yönetici Girişi' : 'İlk Yönetici Şifresi Oluştur'}</h1>
        <p className="mt-1.5 text-sm text-muted">
          {mode === 'login'
            ? 'İnzivaları, ön rezervasyonları ve başvuruları telefondan yönetmek için giriş yap.'
            : 'Yalnızca yetkili yönetici e-postası (hukukyazar@gmail.com) yönetim yetkisine sahiptir.'}
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="adm-email" className="field-label">Yönetici E-posta</label>
            <input
              id="adm-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              className="field"
            />
          </div>
          <div>
            <label htmlFor="adm-pass" className="field-label">Şifre</label>
            <input
              id="adm-pass"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              className="field"
              placeholder="En az 6 karakter"
            />
          </div>
          {msg.text && (
            <p role="alert" className={`rounded-xl px-4 py-3 text-sm ${msg.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-brand-soft text-brand'}`}>
              {msg.text}
            </p>
          )}
          <button type="submit" className="btn btn-primary h-11 w-full" disabled={busy}>
            {busy && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
            {mode === 'login' ? 'Giriş Yap' : 'Şifre Oluştur'}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setMode((m) => (m === 'login' ? 'signup' : 'login'))
            setMsg({ type: '', text: '' })
          }}
          className="mt-4 w-full text-center text-xs font-medium text-muted hover:text-brand cursor-pointer"
        >
          {mode === 'login' ? 'Henüz şifren yok mu? İlk yönetici şifresi oluştur' : 'Zaten şifren var mı? Giriş yap'}
        </button>
      </div>
    </section>
  )
}

function RetreatEditor({ initial, hosts, onSave, onCancel }) {
  const [form, setForm] = useState(() =>
    initial
      ? {
          ...EMPTY_FORM,
          ...initial,
          host_id: initial.host_id || hosts[0]?.id || '',
          includes_text: (initial.includes || []).join('\n'),
          excludes_text: (initial.excludes || []).join('\n'),
          diets: initial.diets || [],
          room_types: initial.room_types || ['Paylaşımlı Oda', 'Tek Kişilik Oda'],
        }
      : { ...EMPTY_FORM, host_id: hosts[0]?.id || '' },
  )
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const set = (k, v) => setForm((s) => ({ ...s, [k]: v }))
  const toggleArr = (k, val) =>
    set(k, form[k].includes(val) ? form[k].filter((x) => x !== val) : [...form[k], val])

  async function onFileChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError('')
    const res = await uploadRetreatImage(file)
    setUploading(false)
    if (res.ok) set('cover_url', res.url)
    else setError(`Fotoğraf yüklenemedi: ${res.error}`)
  }

  async function submit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    const slug = (form.slug || slugify(form.title)).trim()
    const payload = {
      ...(form.id ? { id: form.id } : {}),
      title: form.title.trim(),
      slug,
      region: form.region,
      location: form.location.trim() || null,
      theme: form.theme,
      host_id: form.host_id || null,
      start_date: form.start_date,
      duration_days: Number(form.duration_days) || 3,
      price_shared: Number(form.price_shared) || 0,
      price_single: Number(form.price_single) || 0,
      capacity: Number(form.capacity) || 12,
      spots_left: Number(form.spots_left) || 0,
      level: form.level.trim() || 'Her Seviye',
      transport_note: form.transport_note.trim() || null,
      summary: form.summary.trim() || null,
      description: form.description.trim() || null,
      cover_url: form.cover_url.trim() || '/images/hero_kazdaglari.webp',
      gallery_urls: [form.cover_url.trim() || '/images/hero_kazdaglari.webp'],
      diets: form.diets,
      room_types: form.room_types.length ? form.room_types : ['Paylaşımlı Oda'],
      includes: form.includes_text.split('\n').map((s) => s.trim()).filter(Boolean),
      excludes: form.excludes_text.split('\n').map((s) => s.trim()).filter(Boolean),
      is_featured: Boolean(form.is_featured),
      is_published: Boolean(form.is_published),
    }
    const res = await saveRetreat(payload)
    setSaving(false)
    if (res.ok) onSave()
    else setError(`Kaydedilemedi: ${res.error}`)
  }

  return (
    <form onSubmit={submit} className="card space-y-4 p-5 sm:p-6">
      <div className="flex items-center justify-between border-b border-line pb-4">
        <h2 className="text-lg font-semibold">{form.id ? 'İnzivayı Düzenle' : 'Yeni İnziva Ekle'}</h2>
        <button type="button" onClick={onCancel} className="btn btn-ghost px-2" aria-label="Kapat">
          <X className="size-5" />
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="field-label">Başlık</label>
          <input
            required
            className="field"
            value={form.title}
            onChange={(e) => {
              const title = e.target.value
              setForm((s) => ({ ...s, title, slug: s.id ? s.slug : slugify(title) }))
            }}
            placeholder="ör. Kazdağları Bahar Yoga Kampı"
          />
        </div>
        <div>
          <label className="field-label">URL Kısa Adı (slug)</label>
          <input required className="field" value={form.slug} onChange={(e) => set('slug', slugify(e.target.value))} />
        </div>
        <div>
          <label className="field-label">Eğitmen</label>
          <select className="field" value={form.host_id} onChange={(e) => set('host_id', e.target.value)}>
            <option value="">Seçilmedi</option>
            {hosts.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
          </select>
        </div>
        <div>
          <label className="field-label">Bölge</label>
          <select className="field" value={form.region} onChange={(e) => set('region', e.target.value)}>
            {ADMIN_REGIONS.map((r) => <option key={r}>{r}</option>)}
          </select>
        </div>
        <div>
          <label className="field-label">Konum Detayı</label>
          <input className="field" value={form.location || ''} onChange={(e) => set('location', e.target.value)} placeholder="ör. Adatepe, Ayvacık" />
        </div>
        <div>
          <label className="field-label">Tema</label>
          <select className="field" value={form.theme} onChange={(e) => set('theme', e.target.value)}>
            {THEMES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="field-label">Başlangıç Tarihi</label>
          <input type="date" required className="field" value={form.start_date} onChange={(e) => set('start_date', e.target.value)} />
        </div>
        <div>
          <label className="field-label">Süre (Gün)</label>
          <input type="number" min={1} max={30} required className="field" value={form.duration_days} onChange={(e) => set('duration_days', e.target.value)} />
        </div>
        <div>
          <label className="field-label">Seviye</label>
          <input className="field" value={form.level || ''} onChange={(e) => set('level', e.target.value)} />
        </div>
        <div>
          <label className="field-label">Paylaşımlı Oda Fiyatı (₺)</label>
          <input type="number" min={0} required className="field" value={form.price_shared} onChange={(e) => set('price_shared', e.target.value)} />
        </div>
        <div>
          <label className="field-label">Tek Kişilik Oda Fiyatı (₺)</label>
          <input type="number" min={0} required className="field" value={form.price_single} onChange={(e) => set('price_single', e.target.value)} />
        </div>
        <div>
          <label className="field-label">Toplam Kontenjan</label>
          <input type="number" min={1} required className="field" value={form.capacity} onChange={(e) => set('capacity', e.target.value)} />
        </div>
        <div>
          <label className="field-label">Kalan Kontenjan</label>
          <input type="number" min={0} required className="field" value={form.spots_left} onChange={(e) => set('spots_left', e.target.value)} />
        </div>

        <div className="sm:col-span-2">
          <label className="field-label">Kapak Fotoğrafı (Telefondan yükle veya URL gir)</label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input className="field flex-1" value={form.cover_url || ''} onChange={(e) => set('cover_url', e.target.value)} placeholder="https://..." />
            <label className="btn btn-outline shrink-0">
              {uploading ? <LoaderCircle className="size-4 animate-spin" /> : <Upload className="size-4" />}
              {uploading ? 'Yükleniyor...' : 'Fotoğraf Yükle'}
              <input type="file" accept="image/*" onChange={onFileChange} className="sr-only" disabled={uploading} />
            </label>
          </div>
        </div>

        <div className="sm:col-span-2">
          <label className="field-label">Kısa Özet</label>
          <input className="field" value={form.summary || ''} onChange={(e) => set('summary', e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <label className="field-label">Detaylı Açıklama</label>
          <textarea rows={3} className="field" value={form.description || ''} onChange={(e) => set('description', e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <label className="field-label">Ulaşım Notu</label>
          <input className="field" value={form.transport_note || ''} onChange={(e) => set('transport_note', e.target.value)} placeholder="ör. İzmir Havalimanı'na 40 dk" />
        </div>

        <div>
          <label className="field-label">Fiyata Dahil Olanlar (her satıra 1 madde)</label>
          <textarea rows={4} className="field" value={form.includes_text} onChange={(e) => set('includes_text', e.target.value)} />
        </div>
        <div>
          <label className="field-label">Fiyata Dahil Olmayanlar (her satıra 1 madde)</label>
          <textarea rows={4} className="field" value={form.excludes_text} onChange={(e) => set('excludes_text', e.target.value)} />
        </div>

        <div className="flex flex-wrap gap-4 sm:col-span-2">
          {['Vegan', 'Vejetaryen', 'Glutensiz'].map((d) => (
            <label key={d} className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="check" checked={form.diets.includes(d)} onChange={() => toggleArr('diets', d)} />
              {d}
            </label>
          ))}
          {['Paylaşımlı Oda', 'Tek Kişilik Oda'].map((rt) => (
            <label key={rt} className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="check" checked={form.room_types.includes(rt)} onChange={() => toggleArr('room_types', rt)} />
              {rt}
            </label>
          ))}
        </div>

        <div className="flex flex-wrap gap-6 border-t border-line pt-4 sm:col-span-2">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" className="check" checked={form.is_published} onChange={(e) => set('is_published', e.target.checked)} />
            Yayında (sitede görünsün)
          </label>
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" className="check" checked={form.is_featured} onChange={(e) => set('is_featured', e.target.checked)} />
            Ana sayfada öne çıkar
          </label>
        </div>
      </div>

      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} className="btn btn-outline">Vazgeç</button>
        <button type="submit" className="btn btn-primary" disabled={saving || uploading}>
          {saving && <LoaderCircle className="size-4 animate-spin" />}
          Kaydet
        </button>
      </div>
    </form>
  )
}

const EMPTY_HOST = {
  id: null,
  name: '',
  slug: '',
  title: '',
  city: '',
  years_experience: 5,
  avatar_url: '',
  bio: '',
  specialties_text: 'Hatha Yoga\nMeditasyon',
  certifications_text: 'RYT 200 Yoga Alliance',
}

function HostEditor({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(() =>
    initial
      ? {
          ...EMPTY_HOST,
          ...initial,
          years_experience: initial.years_experience ?? 5,
          specialties_text: (initial.specialties || []).join('\n'),
          certifications_text: (initial.certifications || []).join('\n'),
        }
      : { ...EMPTY_HOST },
  )
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const set = (k, v) => setForm((s) => ({ ...s, [k]: v }))

  async function onFileChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError('')
    const res = await uploadRetreatImage(file)
    setUploading(false)
    if (res.ok) set('avatar_url', res.url)
    else setError(`Fotoğraf yüklenemedi: ${res.error}`)
  }

  async function submit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    const payload = {
      ...(form.id ? { id: form.id } : {}),
      name: form.name.trim(),
      slug: (form.slug || slugify(form.name)).trim(),
      title: form.title.trim() || null,
      city: form.city.trim() || null,
      years_experience: Number(form.years_experience) || null,
      avatar_url: form.avatar_url.trim() || null,
      bio: form.bio.trim() || null,
      specialties: form.specialties_text.split('\n').map((s) => s.trim()).filter(Boolean),
      certifications: form.certifications_text.split('\n').map((s) => s.trim()).filter(Boolean),
    }
    const res = await saveHost(payload)
    setSaving(false)
    if (res.ok) onSave()
    else setError(`Kaydedilemedi: ${res.error}`)
  }

  return (
    <form onSubmit={submit} className="card space-y-4 p-5 sm:p-6">
      <div className="flex items-center justify-between border-b border-line pb-4">
        <h2 className="text-lg font-semibold">{form.id ? 'Eğitmeni Düzenle' : 'Yeni Eğitmen / Okul Ekle'}</h2>
        <button type="button" onClick={onCancel} className="btn btn-ghost px-2" aria-label="Kapat">
          <X className="size-5" />
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label">Ad Soyad / Okul Adı</label>
          <input
            required
            className="field"
            value={form.name}
            onChange={(e) => {
              const name = e.target.value
              setForm((s) => ({ ...s, name, slug: s.id ? s.slug : slugify(name) }))
            }}
            placeholder="ör. Zeynep Aydın"
          />
        </div>
        <div>
          <label className="field-label">Profil Kısa Adı (slug)</label>
          <input required className="field" value={form.slug} onChange={(e) => set('slug', slugify(e.target.value))} />
        </div>
        <div>
          <label className="field-label">Unvan</label>
          <input className="field" value={form.title || ''} onChange={(e) => set('title', e.target.value)} placeholder="ör. E-RYT 500 Yoga Eğitmeni" />
        </div>
        <div>
          <label className="field-label">Şehir / Bölge</label>
          <input className="field" value={form.city || ''} onChange={(e) => set('city', e.target.value)} placeholder="ör. İzmir / Kazdağları" />
        </div>
        <div>
          <label className="field-label">Deneyim (Yıl)</label>
          <input type="number" min={0} max={60} className="field" value={form.years_experience} onChange={(e) => set('years_experience', e.target.value)} />
        </div>
        <div>
          <label className="field-label">Profil Fotoğrafı</label>
          <div className="flex gap-2">
            <input className="field flex-1" value={form.avatar_url || ''} onChange={(e) => set('avatar_url', e.target.value)} placeholder="https://..." />
            <label className="btn btn-outline shrink-0 px-3">
              {uploading ? <LoaderCircle className="size-4 animate-spin" /> : <Upload className="size-4" />}
              <input type="file" accept="image/*" onChange={onFileChange} className="sr-only" disabled={uploading} />
            </label>
          </div>
        </div>
        <div className="sm:col-span-2">
          <label className="field-label">Biyografi</label>
          <textarea rows={3} className="field" value={form.bio || ''} onChange={(e) => set('bio', e.target.value)} />
        </div>
        <div>
          <label className="field-label">Uzmanlıklar (her satıra 1 madde)</label>
          <textarea rows={3} className="field" value={form.specialties_text} onChange={(e) => set('specialties_text', e.target.value)} />
        </div>
        <div>
          <label className="field-label">Sertifikalar (her satıra 1 madde)</label>
          <textarea rows={3} className="field" value={form.certifications_text} onChange={(e) => set('certifications_text', e.target.value)} />
        </div>
      </div>
      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} className="btn btn-outline">Vazgeç</button>
        <button type="submit" className="btn btn-primary" disabled={saving || uploading}>
          {saving && <LoaderCircle className="size-4 animate-spin" />}
          Kaydet
        </button>
      </div>
    </form>
  )
}

export default function Admin({ onDataChanged }) {
  const [session, setSession] = useState(null)
  const [authChecked, setAuthChecked] = useState(false)
  const [tab, setTab] = useState('retreats') // retreats | hosts | bookings | applications | reviews | newsletter
  const [data, setData] = useState({ retreats: [], hosts: [], bookings: [], applications: [], subscribers: [], reviews: [] })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null) // null | 'new' | retreatObj
  const [editingHost, setEditingHost] = useState(null) // null | 'new' | hostObj
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!supabase) return
    let alive = true
    supabase.auth.getSession().then(({ data: d }) => {
      if (!alive) return
      setSession(d.session)
      setAuthChecked(true)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_ev, nextSession) => {
      setSession(nextSession)
      setAuthChecked(true)
    })
    return () => {
      alive = false
      sub.subscription.unsubscribe()
    }
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    const res = await fetchAdminDashboard()
    setLoading(false)
    if (res.ok) setData(res)
    else setError(res.error || 'Yönetim verileri okunamadı. Yetkili hesapla giriş yaptığınızdan emin olun.')
  }, [])

  useEffect(() => {
    if (!session) return
    const t = setTimeout(() => {
      load()
    }, 0)
    return () => clearTimeout(t)
  }, [session, load])

  if (!isSupabaseConfigured) {
    return (
      <section className="container-x max-w-lg py-20 text-center">
        <h1 className="text-2xl font-bold">Supabase bağlantısı bulunamadı</h1>
        <p className="mt-2 text-sm text-muted">Yönetim paneli için `.env` dosyasında Supabase anahtarlarının tanımlı olması gerekir.</p>
      </section>
    )
  }

  if (!authChecked) {
    return (
      <div className="container-x flex justify-center py-24">
        <LoaderCircle className="size-7 animate-spin text-brand" />
      </div>
    )
  }

  if (!session) return <AuthView onSignedIn={setSession} />

  const afterChange = async () => {
    await load()
    onDataChanged?.()
  }

  const togglePublish = async (r) => {
    await saveRetreat({ id: r.id, is_published: !r.is_published })
    afterChange()
  }

  const adjustSpots = async (r, delta) => {
    const next = Math.max(0, Math.min(r.capacity, (r.spots_left ?? 0) + delta))
    await saveRetreat({ id: r.id, spots_left: next })
    afterChange()
  }

  const removeRetreat = async (r) => {
    if (!window.confirm(`"${r.title}" inzivasını silmek istediğine emin misin?`)) return
    await deleteRetreat(r.id)
    afterChange()
  }

  const copyEmails = async () => {
    const text = data.subscribers.map((s) => s.email).join(', ')
    await navigator.clipboard?.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const TABS = [
    { id: 'retreats', label: `İnzivalar (${data.retreats.length})` },
    { id: 'hosts', label: `Eğitmenler (${data.hosts.length})` },
    { id: 'bookings', label: `Rezervasyonlar (${data.bookings.length})` },
    { id: 'applications', label: `Başvurular (${data.applications.length})` },
    { id: 'reviews', label: `Yorumlar (${data.reviews.length})` },
    { id: 'newsletter', label: `Bülten (${data.subscribers.length})` },
  ]

  return (
    <div className="container-x pb-16 pt-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="eyebrow">Yönetim Paneli</p>
          <h1 className="mt-1 text-2xl font-bold">Ferahla. Kontrol Merkezi</h1>
          <p className="text-xs text-muted">{session.user?.email}</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={load} className="btn btn-outline px-3" aria-label="Yenile">
            <RefreshCw className={`size-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button type="button" onClick={() => supabase.auth.signOut()} className="btn btn-outline">
            <LogOut className="size-4" /> Çıkış
          </button>
        </div>
      </header>

      {/* Sekmeler */}
      <div className="mt-6 flex gap-2 overflow-x-auto pb-2" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => {
              setTab(t.id)
              setEditing(null)
              setEditingHost(null)
            }}
            className={`btn shrink-0 ${tab === t.id ? 'btn-primary' : 'btn-outline'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && (
        <div role="alert" className="mt-4 rounded-2xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* İNZİVALAR */}
      {tab === 'retreats' && (
        <section className="mt-6 space-y-4">
          {editing ? (
            <RetreatEditor
              initial={editing === 'new' ? null : editing}
              hosts={data.hosts}
              onSave={() => {
                setEditing(null)
                afterChange()
              }}
              onCancel={() => setEditing(null)}
            />
          ) : (
            <>
              <div className="flex justify-end">
                <button type="button" onClick={() => setEditing('new')} className="btn btn-primary">
                  <Plus className="size-4" /> Yeni İnziva Ekle
                </button>
              </div>
              <div className="grid gap-4">
                {data.retreats.map((r) => (
                  <div key={r.id} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                    <img src={assetUrl(r.cover_url)} alt={r.title} className="h-24 w-full shrink-0 rounded-xl object-cover sm:w-32" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${r.is_published ? 'bg-brand-soft text-brand' : 'bg-line text-muted'}`}>
                          {r.is_published ? 'Yayında' : 'Taslak'}
                        </span>
                        <span className="text-xs text-muted">{r.region} · {r.start_date}</span>
                      </div>
                      <h2 className="mt-1 truncate text-base font-semibold">{r.title}</h2>
                      <p className="mt-0.5 text-sm text-muted">
                        Paylaşımlı: <strong className="text-ink">{formatTL(r.price_shared)}</strong> · Tek: {formatTL(r.price_single)}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex items-center gap-1 rounded-full border border-line px-2 py-1 text-xs">
                        <span className="px-1 text-muted">Yer:</span>
                        <button type="button" onClick={() => adjustSpots(r, -1)} className="px-1.5 font-bold hover:text-brand cursor-pointer">−</button>
                        <span className="w-6 text-center font-semibold tabular-nums">{r.spots_left}</span>
                        <button type="button" onClick={() => adjustSpots(r, 1)} className="px-1.5 font-bold hover:text-brand cursor-pointer">+</button>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          const url = `${window.location.origin}${withBase(`/inziva/${r.slug}`)}?onizleme=${r.preview_token}`
                          await navigator.clipboard?.writeText(url)
                          setCopied(r.id)
                          setTimeout(() => setCopied(false), 2000)
                        }}
                        className="btn btn-outline px-3 py-1.5 text-xs"
                        title="Eğitmene gönderilecek özel taslak önizleme linkini kopyala"
                      >
                        {copied === r.id ? <Check className="size-3.5 text-brand" /> : <Link2 className="size-3.5" />}
                        {copied === r.id ? 'Link Kopyalandı' : 'Önizleme Linki'}
                      </button>
                      <button type="button" onClick={() => togglePublish(r)} className="btn btn-outline px-3 py-1.5 text-xs">
                        {r.is_published ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                        {r.is_published ? 'Gizle' : 'Yayınla'}
                      </button>
                      <button type="button" onClick={() => setEditing(r)} className="btn btn-outline px-3 py-1.5 text-xs">
                        <Pencil className="size-3.5" /> Düzenle
                      </button>
                      <button type="button" onClick={() => removeRetreat(r)} className="btn btn-ghost px-2.5 py-1.5 text-red-700" aria-label="Sil">
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      )}

      {/* EĞİTMENLER */}
      {tab === 'hosts' && (
        <section className="mt-6 space-y-4">
          {editingHost ? (
            <HostEditor
              initial={editingHost === 'new' ? null : editingHost}
              onSave={() => {
                setEditingHost(null)
                afterChange()
              }}
              onCancel={() => setEditingHost(null)}
            />
          ) : (
            <>
              <div className="flex justify-end">
                <button type="button" onClick={() => setEditingHost('new')} className="btn btn-primary">
                  <Plus className="size-4" /> Yeni Eğitmen Ekle
                </button>
              </div>
              <div className="grid gap-4">
                {data.hosts.map((h) => (
                  <div key={h.id} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                    {h.avatar_url ? (
                      <img src={assetUrl(h.avatar_url)} alt={h.name} className="size-16 shrink-0 rounded-full object-cover" />
                    ) : (
                      <span className="inline-flex size-16 shrink-0 items-center justify-center rounded-full bg-brand-soft text-lg font-bold text-brand">
                        {h.name.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <h2 className="text-base font-semibold">{h.name}</h2>
                      <p className="text-xs text-muted">{h.title}{h.city ? ` · ${h.city}` : ''}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => setEditingHost(h)} className="btn btn-outline px-3 py-1.5 text-xs">
                        <Pencil className="size-3.5" /> Düzenle
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!window.confirm(`"${h.name}" eğitmenini silmek istediğine emin misin?`)) return
                          await deleteHost(h.id)
                          afterChange()
                        }}
                        className="btn btn-ghost px-2.5 py-1.5 text-red-700"
                        aria-label="Sil"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      )}

      {/* ÖN REZERVASYONLAR */}
      {tab === 'bookings' && (
        <section className="mt-6 space-y-4">
          {data.bookings.length === 0 ? (
            <div className="card p-10 text-center text-sm text-muted">Henüz ön rezervasyon talebi yok.</div>
          ) : (
            data.bookings.map((b) => {
              const st = BOOKING_STATUS[b.status] || BOOKING_STATUS.pending
              const waPhone = (b.phone || '').replace(/\D/g, '').replace(/^0/, '90')
              return (
                <div key={b.id} className="card space-y-3 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${st.cls}`}>{st.label}</span>
                      <h2 className="mt-1.5 text-base font-semibold">{b.full_name}</h2>
                      <p className="text-sm text-muted">{b.retreat_title || b.retreat_slug}</p>
                    </div>
                    <p className="text-right">
                      <span className="block text-lg font-bold text-brand">{formatTL(b.total_price)}</span>
                      <span className="text-xs text-muted">{b.room_type === 'single' ? 'Tek Kişilik' : 'Paylaşımlı'} · {b.guests} kişi</span>
                    </p>
                  </div>
                  {b.diet_note && <p className="rounded-xl bg-page px-3.5 py-2 text-xs text-ink">Not: {b.diet_note}</p>}
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <a href={`tel:${b.phone}`} className="chip hover:border-brand hover:text-brand"><Phone className="size-3.5" /> {b.phone}</a>
                    <a href={`mailto:${b.email}`} className="chip hover:border-brand hover:text-brand"><Mail className="size-3.5" /> {b.email}</a>
                    {waPhone && (
                      <a
                        href={`https://wa.me/${waPhone}?text=${encodeURIComponent(`Merhaba ${b.full_name}, Ferahla ön rezervasyonunuz (${b.retreat_title}) hakkında ulaşıyoruz.`)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="chip border-brand/30 text-brand hover:bg-brand-soft"
                      >
                        <MessageCircle className="size-3.5" /> WhatsApp
                      </a>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2 border-t border-line pt-3">
                    {Object.entries(BOOKING_STATUS).map(([key, info]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={async () => {
                          await updateBookingStatus(b.id, key)
                          load()
                        }}
                        className={`btn px-3 py-1.5 text-xs ${b.status === key ? 'btn-primary' : 'btn-outline'}`}
                      >
                        {info.label}
                      </button>
                    ))}
                  </div>
                </div>
              )
            })
          )}
        </section>
      )}

      {/* EĞİTMEN / TESİS BAŞVURULARI */}
      {tab === 'applications' && (
        <section className="mt-6 space-y-4">
          {data.applications.length === 0 ? (
            <div className="card p-10 text-center text-sm text-muted">Henüz eğitmen veya tesis başvurusu yok.</div>
          ) : (
            data.applications.map((a) => {
              const st = APP_STATUS[a.status] || APP_STATUS.new
              return (
                <div key={a.id} className="card space-y-3 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${st.cls}`}>{st.label}</span>
                        <span className="chip">{a.applicant_type}</span>
                        {a.city && <span className="text-xs text-muted">{a.city}</span>}
                      </div>
                      <h2 className="mt-1.5 text-base font-semibold">{a.full_name}</h2>
                    </div>
                  </div>
                  {a.message && <p className="rounded-xl bg-page px-3.5 py-2.5 text-sm text-muted">{a.message}</p>}
                  <div className="flex flex-wrap gap-2 text-xs">
                    <a href={`mailto:${a.email}`} className="chip hover:text-brand"><Mail className="size-3.5" /> {a.email}</a>
                    {a.phone && <a href={`tel:${a.phone}`} className="chip hover:text-brand"><Phone className="size-3.5" /> {a.phone}</a>}
                    {a.website && <span className="chip">{a.website}</span>}
                  </div>
                  <div className="flex flex-wrap gap-2 border-t border-line pt-3">
                    {Object.entries(APP_STATUS).map(([key, info]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={async () => {
                          await updateApplicationStatus(a.id, key)
                          load()
                        }}
                        className={`btn px-3 py-1.5 text-xs ${a.status === key ? 'btn-primary' : 'btn-outline'}`}
                      >
                        {info.label}
                      </button>
                    ))}
                  </div>
                </div>
              )
            })
          )}
        </section>
      )}

      {/* BÜLTEN ABONELERİ */}
      {tab === 'newsletter' && (
        <section className="mt-6 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted">Toplam {data.subscribers.length} abone</p>
            {data.subscribers.length > 0 && (
              <button type="button" onClick={copyEmails} className="btn btn-outline text-xs">
                {copied ? <Check className="size-3.5 text-brand" /> : <Copy className="size-3.5" />}
                {copied ? 'Kopyalandı!' : 'Tüm E-postaları Kopyala'}
              </button>
            )}
          </div>
          {data.subscribers.length === 0 ? (
            <div className="card p-10 text-center text-sm text-muted">Henüz bülten abonesi yok.</div>
          ) : (
            <div className="card divide-y divide-line">
              {data.subscribers.map((s) => (
                <div key={s.id} className="flex items-center justify-between px-5 py-3 text-sm">
                  <span className="font-medium">{s.email}</span>
                  <span className="text-xs text-muted">{new Date(s.created_at).toLocaleDateString('tr-TR')}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
      {/* YORUMLAR */}
      {tab === 'reviews' && (
        <section className="mt-6 space-y-4">
          {data.reviews.length === 0 ? (
            <div className="card p-10 text-center text-sm text-muted">Henüz katılımcı yorumu yok.</div>
          ) : (
            data.reviews.map((rv) => (
              <div key={rv.id} className="card space-y-3 p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${rv.is_published ? 'bg-brand-soft text-brand' : 'bg-accent-soft text-accent'}`}>
                        {rv.is_published ? 'Yayında' : 'Onay Bekliyor'}
                      </span>
                      <span className="text-xs text-muted">{rv.retreat_slug}</span>
                    </div>
                    <h2 className="mt-1.5 text-base font-semibold">{rv.author_name}</h2>
                  </div>
                  <span className="inline-flex items-center gap-0.5 text-accent">
                    {Array.from({ length: rv.rating }).map((_, i) => (
                      <Star key={i} className="size-4 fill-current" aria-hidden="true" />
                    ))}
                  </span>
                </div>
                <p className="rounded-xl bg-page px-3.5 py-2.5 text-sm text-muted">{rv.comment}</p>
                <div className="flex flex-wrap gap-2 border-t border-line pt-3">
                  <button
                    type="button"
                    onClick={async () => {
                      await updateReviewPublished(rv.id, !rv.is_published)
                      load()
                    }}
                    className={`btn px-3 py-1.5 text-xs ${rv.is_published ? 'btn-outline' : 'btn-primary'}`}
                  >
                    {rv.is_published ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                    {rv.is_published ? 'Gizle' : 'Onayla ve Yayınla'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm('Bu yorumu silmek istediğine emin misin?')) return
                      await deleteReview(rv.id)
                      load()
                    }}
                    className="btn btn-ghost px-3 py-1.5 text-xs text-red-700"
                  >
                    <Trash2 className="size-3.5" /> Sil
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      )}
    </div>
  )
}
