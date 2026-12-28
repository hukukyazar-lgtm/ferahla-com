export const WHATSAPP_PHONE = (import.meta.env.VITE_WHATSAPP_PHONE || '902163352193').replace(/\D/g, '')

export const WHATSAPP_DISPLAY = '+90 216 335 21 93'

export function buildWhatsAppHref(message = '') {
  const base = `https://wa.me/${WHATSAPP_PHONE}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}
