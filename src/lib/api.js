import { supabase, isSupabaseConfigured } from './supabaseClient'
import { FALLBACK_RETREATS } from '../data/fallbackRetreats'
import { assetUrl } from './basePath'
import { trackEvent } from './analytics'

const DEFAULT_EXCLUDES = ['Ulaşım / uçak bileti', 'Kişisel harcamalar', 'Seyahat sağlık sigortası']

const DEMO_RETREAT_SLUGS = new Set([
  'sapanca-gol-kiyisinda-nefes-meditasyon',
  'sile-orman-yuruyusu-yoga',
  'kazdaglari-nefes-soguk-su-kampi',
  'kapadokya-sessizlik-inzivasi',
  'kazdaglari-orman-yoga-inzivasi',
  'urla-longevity-akdeniz-programi',
  'kas-gun-batimi-yoga-kampi',
  'bodrum-ege-detoks-nefes-haftasi',
  'urla-bag-evinde-sessizlik-yoga',
])

const FALLBACK_REVIEWS = [
  {
    id: 'fb-1',
    retreat_slug: 'kazdaglari-orman-yoga-inzivasi',
    author_name: 'Deniz K.',
    rating: 5,
    comment: 'Tek başıma katılmaktan biraz çekiniyordum ama ilk akşam çemberinde herkesle hemen kaynaştık. Sabah çam kokusu içinde yapılan yoga inanılmaz dinlendiriciydi.',
    created_at: '2026-11-15T10:00:00Z',
  },
  {
    id: 'fb-2',
    retreat_slug: 'kazdaglari-orman-yoga-inzivasi',
    author_name: 'Burak T.',
    rating: 5,
    comment: 'Yemekler gerçekten çok lezzetliydi, hiç aç kalmadık. Elif hocanın sakin anlatımı yeni başlayanlar için harika.',
    created_at: '2026-11-20T10:00:00Z',
  },
]

const hostSlugFallback = (name = '') =>
  name
    .toLocaleLowerCase('tr-TR')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const normalize = (r) => {
  const rawHost = r.host || r.hosts || null
  const cover = assetUrl(r.cover_url)
  const rawGallery = Array.isArray(r.gallery_urls) && r.gallery_urls.length > 0 ? r.gallery_urls : [r.cover_url]
  return {
    ...r,
    price_shared: Number(r.price_shared),
    price_single: Number(r.price_single),
    rating: r.rating != null ? Number(r.rating) : null,
    cover_url: cover,
    gallery_urls: rawGallery.filter(Boolean).map(assetUrl),
    host: rawHost
      ? {
          ...rawHost,
          slug: rawHost.slug || hostSlugFallback(rawHost.name),
          avatar_url: assetUrl(rawHost.avatar_url),
          specialties: rawHost.specialties || [],
          certifications: rawHost.certifications || [],
        }
      : null,
    program: Array.isArray(r.program) ? r.program : [],
    includes: r.includes || [],
    excludes: Array.isArray(r.excludes)
      ? r.excludes
      : (r.is_published === false ? [] : DEFAULT_EXCLUDES),
    price_note: r.price_note || null,
    level: r.level || 'Her Seviye (Başlangıç dostu)',
    transport_note: r.transport_note || 'Ulaşım ve buluşma noktası detayları onay sonrası paylaşılır.',
    diets: r.diets || [],
    room_types: r.room_types || [],
    is_real: !DEMO_RETREAT_SLUGS.has(r.slug),
  }
}

/**
 * Yayındaki inzivaları hosts ilişkisiyle çeker.
 * Anahtar yoksa, hata olursa veya tablo boşsa fallback veri döner.
 */
export async function fetchRetreats() {
  if (!isSupabaseConfigured) {
    return { retreats: FALLBACK_RETREATS.map(normalize), source: 'fallback' }
  }
  try {
    const { data, error } = await supabase
      .from('retreats')
      .select('*, hosts(id, slug, name, title, bio, avatar_url, years_experience, city, specialties, certifications, translations)')
      .eq('is_published', true)
      .order('start_date', { ascending: true })
    if (error) throw error
    if (!data || data.length === 0) {
      return { retreats: FALLBACK_RETREATS.map(normalize), source: 'fallback' }
    }
    return { retreats: data.map(normalize), source: 'supabase' }
  } catch (err) {
    console.warn('[Ferahla] Supabase okunamadı, örnek veri kullanılıyor:', err?.message || err)
    return { retreats: FALLBACK_RETREATS.map(normalize), source: 'fallback' }
  }
}

/** Taslak önizleme linkiyle (?onizleme=<token>) yayınlanmamış bir inzivayı çeker. */
export async function fetchRetreatPreview(slug, token) {
  if (!isSupabaseConfigured || !token) return null
  const { data, error } = await supabase.rpc('get_retreat_preview', {
    p_slug: slug,
    p_token: token,
  })
  if (error || !data) return null
  return normalize(data)
}

function notifyAdmin(type, data) {
  if (type === 'booking') {
    trackEvent('generate_lead', {
      event_category: 'booking',
      retreat_slug: data.retreat_slug,
      value: Number(data.total_price) || 0,
      currency: 'TRY',
    })
  } else if (type === 'host_application') {
    trackEvent('host_application', { region: data.region || data.city || '' })
  } else if (type === 'preview_feedback') {
    trackEvent('preview_feedback', { slug: data.slug, action: data.action })
  }
  if (!isSupabaseConfigured || !supabase) return
  supabase.functions.invoke('notify-admin', { body: { type, data } }).catch(() => {})
}

/** Eğitmenin taslak önizleme sayfasından "Onayla & Yayınla" veya "Düzenleme İste" göndermesini sağlar. */
export async function submitPreviewFeedback({ slug, token, action, note, contact }) {
  if (!isSupabaseConfigured) return { ok: false, error: 'Supabase bağlı değil.' }
  const { data, error } = await supabase.rpc('submit_preview_feedback', {
    p_slug: slug,
    p_token: token,
    p_action: action,
    p_note: note || null,
    p_contact: contact || null,
  })
  if (error) return { ok: false, error: error.message }
  if (data?.ok) notifyAdmin('preview_feedback', { slug, action, note, contact })
  return data || { ok: false, error: 'Bilinmeyen hata.' }
}

/** Bir inzivanın yayındaki yorumlarını çeker. */
export async function fetchReviewsByRetreat(retreatSlug) {
  if (!isSupabaseConfigured) {
    return FALLBACK_REVIEWS.filter((x) => x.retreat_slug === retreatSlug)
  }
  const { data, error } = await supabase
    .from('reviews')
    .select('id, retreat_slug, author_name, rating, comment, created_at')
    .eq('retreat_slug', retreatSlug)
    .eq('is_published', true)
    .order('created_at', { ascending: false })
  if (error) return []
  return data || []
}

/** Yeni katılımcı yorumu ekler (moderasyon bekliyor olarak: is_published = false). */
export async function createReview(payload) {
  if (!isSupabaseConfigured) {
    await new Promise((r) => setTimeout(r, 400))
    return { ok: true, demo: true }
  }
  const { error } = await supabase.from('reviews').insert({ ...payload, is_published: false })
  if (error) return { ok: false, error: error.message }
  return { ok: true }
}

/** Ön rezervasyonu `bookings` tablosuna ekler. */
export async function createBooking(payload) {
  if (!isSupabaseConfigured) {
    await new Promise((r) => setTimeout(r, 600))
    return { ok: true, demo: true }
  }
  const { error } = await supabase.from('bookings').insert({ ...payload, status: 'pending' })
  if (error) return { ok: false, error: error.message }
  notifyAdmin('booking', payload)
  return { ok: true }
}

/** Eğitmen / tesis başvurusunu `host_applications` tablosuna ekler. */
export async function createHostApplication(payload) {
  if (!isSupabaseConfigured) {
    await new Promise((r) => setTimeout(r, 600))
    return { ok: true, demo: true }
  }
  const { error } = await supabase.from('host_applications').insert({ ...payload, status: 'new' })
  if (error) return { ok: false, error: error.message }
  notifyAdmin('host_application', payload)
  return { ok: true }
}

/** E-posta bültenine kayıt ekler. */
export async function subscribeNewsletter(email) {
  if (!isSupabaseConfigured) {
    await new Promise((r) => setTimeout(r, 400))
    return { ok: true, demo: true }
  }
  const { error } = await supabase
    .from('newsletter_subscribers')
    .insert({ email: email.trim().toLowerCase(), kvkk_consent: true })
  if (error) {
    if (error.code === '23505') return { ok: true, duplicate: true }
    return { ok: false, error: error.message }
  }
  return { ok: true }
}

/* ---------- ADMIN API ---------- */

export async function fetchAdminDashboard() {
  if (!supabase) return { ok: false, error: 'Supabase yapılandırılmamış.' }
  const [retreatsRes, hostsRes, bookingsRes, appsRes, newsRes, reviewsRes] = await Promise.all([
    supabase.from('retreats').select('*, hosts(id, name)').order('start_date', { ascending: true }),
    supabase.from('hosts').select('*').order('name', { ascending: true }),
    supabase.from('bookings').select('*').order('created_at', { ascending: false }),
    supabase.from('host_applications').select('*').order('created_at', { ascending: false }),
    supabase.from('newsletter_subscribers').select('*').order('created_at', { ascending: false }),
    supabase.from('reviews').select('*').order('created_at', { ascending: false }),
  ])
  const firstErr = [retreatsRes, hostsRes, bookingsRes, appsRes, newsRes, reviewsRes].find((r) => r.error)?.error
  if (firstErr) return { ok: false, error: firstErr.message }
  return {
    ok: true,
    retreats: retreatsRes.data || [],
    hosts: hostsRes.data || [],
    bookings: bookingsRes.data || [],
    applications: appsRes.data || [],
    subscribers: newsRes.data || [],
    reviews: reviewsRes.data || [],
  }
}

export async function updateReviewPublished(id, is_published) {
  if (!supabase) return { ok: false, error: 'Supabase yok.' }
  const { error } = await supabase.from('reviews').update({ is_published }).eq('id', id)
  if (error) return { ok: false, error: error.message }
  return { ok: true }
}

export async function deleteReview(id) {
  if (!supabase) return { ok: false, error: 'Supabase yok.' }
  const { error } = await supabase.from('reviews').delete().eq('id', id)
  if (error) return { ok: false, error: error.message }
  return { ok: true }
}

export async function saveRetreat(record) {
  if (!supabase) return { ok: false, error: 'Supabase yok.' }
  const { id, ...fields } = record
  const query = id
    ? supabase.from('retreats').update(fields).eq('id', id).select().single()
    : supabase.from('retreats').insert(fields).select().single()
  const { data, error } = await query
  if (error) return { ok: false, error: error.message }
  return { ok: true, data }
}

export async function deleteRetreat(id) {
  if (!supabase) return { ok: false, error: 'Supabase yok.' }
  const { error } = await supabase.from('retreats').delete().eq('id', id)
  if (error) return { ok: false, error: error.message }
  return { ok: true }
}

export async function saveHost(record) {
  if (!supabase) return { ok: false, error: 'Supabase yok.' }
  const { id, ...fields } = record
  const query = id
    ? supabase.from('hosts').update(fields).eq('id', id).select().single()
    : supabase.from('hosts').insert(fields).select().single()
  const { data, error } = await query
  if (error) return { ok: false, error: error.message }
  return { ok: true, data }
}

export async function deleteHost(id) {
  if (!supabase) return { ok: false, error: 'Supabase yok.' }
  const { error } = await supabase.from('hosts').delete().eq('id', id)
  if (error) return { ok: false, error: error.message }
  return { ok: true }
}

export async function updateBookingStatus(id, status) {
  if (!supabase) return { ok: false, error: 'Supabase yok.' }
  const { error } = await supabase.from('bookings').update({ status }).eq('id', id)
  if (error) return { ok: false, error: error.message }
  return { ok: true }
}

export async function updateApplicationStatus(id, status) {
  if (!supabase) return { ok: false, error: 'Supabase yok.' }
  const { error } = await supabase.from('host_applications').update({ status }).eq('id', id)
  if (error) return { ok: false, error: error.message }
  return { ok: true }
}

export async function uploadRetreatImage(file) {
  if (!supabase) return { ok: false, error: 'Supabase yok.' }
  const ext = (file.name.split('.').pop() || 'webp').toLowerCase().replace(/[^a-z0-9]/g, '')
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  const { error } = await supabase.storage.from('retreat-images').upload(path, file, {
    cacheControl: '31536000',
    upsert: false,
  })
  if (error) return { ok: false, error: error.message }
  const { data } = supabase.storage.from('retreat-images').getPublicUrl(path)
  return { ok: true, url: data.publicUrl }
}
