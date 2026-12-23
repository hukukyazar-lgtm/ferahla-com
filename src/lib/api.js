import { supabase, isSupabaseConfigured } from './supabaseClient'
import { FALLBACK_RETREATS } from '../data/fallbackRetreats'
import { assetUrl } from './basePath'

const DEFAULT_EXCLUDES = ['Ulaşım / uçak bileti', 'Kişisel harcamalar', 'Seyahat sağlık sigortası']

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
    host: rawHost ? { ...rawHost, avatar_url: assetUrl(rawHost.avatar_url) } : null,
    program: Array.isArray(r.program) ? r.program : [],
    includes: r.includes || [],
    excludes: Array.isArray(r.excludes) && r.excludes.length > 0 ? r.excludes : DEFAULT_EXCLUDES,
    level: r.level || 'Her Seviye (Başlangıç dostu)',
    transport_note: r.transport_note || 'Ulaşım ve buluşma noktası detayları onay sonrası paylaşılır.',
    diets: r.diets || [],
    room_types: r.room_types || [],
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
      .select('*, hosts(id, name, title, bio, avatar_url, years_experience)')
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

/** Ön rezervasyonu `bookings` tablosuna ekler. */
export async function createBooking(payload) {
  if (!isSupabaseConfigured) {
    await new Promise((r) => setTimeout(r, 600))
    return { ok: true, demo: true }
  }
  const { error } = await supabase.from('bookings').insert({ ...payload, status: 'pending' })
  if (error) return { ok: false, error: error.message }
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
  const [retreatsRes, hostsRes, bookingsRes, appsRes, newsRes] = await Promise.all([
    supabase.from('retreats').select('*, hosts(id, name)').order('start_date', { ascending: true }),
    supabase.from('hosts').select('*').order('name', { ascending: true }),
    supabase.from('bookings').select('*').order('created_at', { ascending: false }),
    supabase.from('host_applications').select('*').order('created_at', { ascending: false }),
    supabase.from('newsletter_subscribers').select('*').order('created_at', { ascending: false }),
  ])
  const firstErr = [retreatsRes, hostsRes, bookingsRes, appsRes, newsRes].find((r) => r.error)?.error
  if (firstErr) return { ok: false, error: firstErr.message }
  return {
    ok: true,
    retreats: retreatsRes.data || [],
    hosts: hostsRes.data || [],
    bookings: bookingsRes.data || [],
    applications: appsRes.data || [],
    subscribers: newsRes.data || [],
  }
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
