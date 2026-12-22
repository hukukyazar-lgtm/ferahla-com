import { supabase, isSupabaseConfigured } from './supabaseClient'
import { FALLBACK_RETREATS } from '../data/fallbackRetreats'
import { assetUrl } from './basePath'

const normalize = (r) => {
  const rawHost = r.host || r.hosts || null
  return {
    ...r,
    price_shared: Number(r.price_shared),
    price_single: Number(r.price_single),
    rating: r.rating != null ? Number(r.rating) : null,
    cover_url: assetUrl(r.cover_url),
    host: rawHost ? { ...rawHost, avatar_url: assetUrl(rawHost.avatar_url) } : null,
    program: Array.isArray(r.program) ? r.program : [],
    includes: r.includes || [],
    diets: r.diets || [],
    room_types: r.room_types || [],
  }
}

/**
 * Yayındaki inzivaları hosts ilişkisiyle çeker.
 * Anahtar yoksa, hata olursa veya tablo boşsa fallback veri döner.
 * @returns {Promise<{ retreats: any[], source: 'supabase' | 'fallback' }>}
 */
export async function fetchRetreats() {
  if (!isSupabaseConfigured) {
    return { retreats: FALLBACK_RETREATS.map(normalize), source: 'fallback' }
  }
  try {
    const { data, error } = await supabase
      .from('retreats')
      .select('*, hosts(name, title, bio, avatar_url, years_experience)')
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
