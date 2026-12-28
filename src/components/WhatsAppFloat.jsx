import { MessageCircle } from 'lucide-react'
import { useI18n } from '../i18n/i18nContextObj'
import { buildWhatsAppHref } from '../lib/whatsapp'

const LABELS = {
  tr: {
    btn: 'WhatsApp',
    aria: 'WhatsApp Business ile iletişime geç',
    msg: 'Merhaba Ferahla! İnziva ve kamplar hakkında bilgi almak istiyorum.',
  },
  en: {
    btn: 'WhatsApp',
    aria: 'Chat with Ferahla on WhatsApp Business',
    msg: 'Hello Ferahla! I would like to learn more about your retreats.',
  },
  de: {
    btn: 'WhatsApp',
    aria: 'Mit Ferahla über WhatsApp Business chatten',
    msg: 'Hallo Ferahla! Ich möchte mehr über eure Retreats erfahren.',
  },
  ru: {
    btn: 'WhatsApp',
    aria: 'Написать в Ferahla через WhatsApp Business',
    msg: 'Здравствуйте, Ferahla! Хочу узнать подробнее о ретритах.',
  },
}

export default function WhatsAppFloat({ path }) {
  const { lang } = useI18n()
  if (path === '/admin') return null

  const copy = LABELS[lang] || LABELS.tr
  const href = buildWhatsAppHref(copy.msg)
  const isDetail = path?.startsWith('/inziva/')

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={copy.aria}
      className={`fixed right-4 z-40 inline-flex items-center gap-2 rounded-full bg-brand px-4 py-3 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-[1.03] hover:bg-brand/95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
        isDetail ? 'bottom-20 lg:bottom-6' : 'bottom-5'
      }`}
    >
      <MessageCircle className="size-4 shrink-0" aria-hidden="true" />
      <span>{copy.btn}</span>
    </a>
  )
}
