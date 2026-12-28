import { useEffect, useRef, useState } from 'react'
import { MessageCircle, X, LoaderCircle, CircleCheck, Mail, Phone } from 'lucide-react'
import { useI18n } from '../i18n/i18nContextObj'
import { createHostApplication } from '../lib/api'
import { useDialogLightDismiss } from '../lib/dialogFallback'
import { Link } from '../lib/router'

const COPY = {
  tr: {
    floatBtn: 'Bize Sor',
    floatAria: 'Ferahla ekibine hızlı soru sor',
    title: 'Bize Sorun',
    sub: 'Sorunuzu bırakın; ekibimiz en kısa sürede e-posta veya telefonla size dönüş yapsın.',
    name: 'Adınız Soyadınız',
    namePh: 'Örn. Zeynep Kaya',
    email: 'E-posta Adresiniz',
    emailPh: 'ornek@eposta.com',
    phone: 'Telefon (isteğe bağlı)',
    phonePh: '+90 5xx xxx xx xx',
    msg: 'Sorunuz / Merak Ettiğiniz Konu',
    msgPh: 'Tarih, oda tipi, ulaşım veya program hakkında sorunuzu yazabilirsiniz...',
    kvkkBefore: 'Soruma yanıt verilebilmesi için bilgilerimin işlenmesini ve ',
    kvkkLink: 'KVKK Aydınlatma Metni',
    kvkkAfter: '’ni okudum, onaylıyorum.',
    submit: 'Soruyu Gönder',
    sending: 'Gönderiliyor...',
    doneTitle: 'Sorunuz Alındı',
    doneDesc: 'Mesajınız ekibimize iletildi. En kısa sürede e-posta ile dönüş yapacağız.',
    close: 'Kapat',
    alt: 'Doğrudan iletişim: e.asena@ferahla.com · 0216 335 21 93',
    errFallback: 'Gönderim sırasında bir sorun oluştu. Lütfen e.asena@ferahla.com adresine yazın.',
  },
  en: {
    floatBtn: 'Ask Us',
    floatAria: 'Ask the Ferahla team a quick question',
    title: 'Ask Us',
    sub: 'Leave your question and our team will reply promptly by email.',
    name: 'Full Name',
    namePh: 'e.g. Sarah Miller',
    email: 'Email Address',
    emailPh: 'you@example.com',
    phone: 'Phone (optional)',
    phonePh: '+90 5xx xxx xx xx',
    msg: 'Your Question',
    msgPh: 'Ask about dates, room options, transfers, or the program...',
    kvkkBefore: 'I have read and accept the ',
    kvkkLink: 'Privacy Notice',
    kvkkAfter: ' so you can reply to my inquiry.',
    submit: 'Send Question',
    sending: 'Sending...',
    doneTitle: 'Question Received',
    doneDesc: 'Your message has been sent to our team. We will reply by email shortly.',
    close: 'Close',
    alt: 'Direct contact: e.asena@ferahla.com · +90 216 335 21 93',
    errFallback: 'Something went wrong. Please email e.asena@ferahla.com.',
  },
  de: {
    floatBtn: 'Frag uns',
    floatAria: 'Schnelle Frage an das Ferahla-Team senden',
    title: 'Frag uns',
    sub: 'Stelle deine Frage – unser Team antwortet dir zeitnah per E-Mail.',
    name: 'Vor- und Nachname',
    namePh: 'z. B. Anna Weber',
    email: 'E-Mail-Adresse',
    emailPh: 'name@beispiel.de',
    phone: 'Telefon (optional)',
    phonePh: '+49 ...',
    msg: 'Deine Frage',
    msgPh: 'Frage zu Terminen, Zimmern, Anreise oder Ablauf...',
    kvkkBefore: 'Ich habe die ',
    kvkkLink: 'Datenschutzhinweise',
    kvkkAfter: ' gelesen und stimme der Verarbeitung zur Beantwortung zu.',
    submit: 'Frage senden',
    sending: 'Wird gesendet...',
    doneTitle: 'Frage erhalten',
    doneDesc: 'Deine Nachricht ist bei unserem Team eingegangen. Wir melden uns per E-Mail.',
    close: 'Schließen',
    alt: 'Direktkontakt: e.asena@ferahla.com · +90 216 335 21 93',
    errFallback: 'Etwas ist schiefgelaufen. Bitte schreibe an e.asena@ferahla.com.',
  },
  ru: {
    floatBtn: 'Задать вопрос',
    floatAria: 'Задать быстрый вопрос команде Ferahla',
    title: 'Задать вопрос',
    sub: 'Оставьте вопрос — наша команда скоро ответит вам на почту.',
    name: 'Имя и фамилия',
    namePh: 'Например, Анна Иванова',
    email: 'Эл. почта',
    emailPh: 'you@example.com',
    phone: 'Телефон (необязательно)',
    phonePh: '+7 ...',
    msg: 'Ваш вопрос',
    msgPh: 'Спросите о датах, проживании, трансфере или программе...',
    kvkkBefore: 'Я прочитал(а) и принимаю ',
    kvkkLink: 'Политику конфиденциальности',
    kvkkAfter: ' для ответа на мой запрос.',
    submit: 'Отправить вопрос',
    sending: 'Отправка...',
    doneTitle: 'Вопрос получен',
    doneDesc: 'Ваше сообщение передано команде Ferahla. Мы ответим по электронной почте.',
    close: 'Закрыть',
    alt: 'Прямой контакт: e.asena@ferahla.com · +90 216 335 21 93',
    errFallback: 'Произошла ошибка. Напишите на e.asena@ferahla.com.',
  },
}

export default function QuickContactDialog({ path }) {
  const { lang } = useI18n()
  const c = COPY[lang] || COPY.tr
  const dialogRef = useRef(null)
  useDialogLightDismiss(dialogRef)

  const [subject, setSubject] = useState('')
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')

  useEffect(() => {
    const onAsk = (e) => {
      setSubject(e.detail?.subject || '')
      setStatus('idle')
      setError('')
      dialogRef.current?.showModal()
    }
    window.addEventListener('ferahla:ask', onAsk)
    return () => window.removeEventListener('ferahla:ask', onAsk)
  }, [])

  if (path === '/admin') return null

  const isDetail = path?.startsWith('/inziva/')

  async function onSubmit(e) {
    e.preventDefault()
    const form = e.currentTarget
    if (!form.reportValidity()) return
    const f = new FormData(form)
    setStatus('sending')
    setError('')
    const rawMsg = String(f.get('message') || '').trim()
    const fullMsg = subject ? `[Konu: ${subject}] ${rawMsg}` : rawMsg

    const res = await createHostApplication({
      applicant_type: 'Katılımcı',
      full_name: String(f.get('full_name') || '').trim(),
      email: String(f.get('email') || '').trim(),
      phone: String(f.get('phone') || '').trim() || null,
      message: fullMsg,
      kvkk_consent: true,
    })

    if (res.ok) {
      setStatus('done')
      form.reset()
    } else {
      setStatus('error')
      setError(res.error || c.errFallback)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setSubject('')
          setStatus('idle')
          setError('')
          dialogRef.current?.showModal()
        }}
        aria-label={c.floatAria}
        className={`fixed right-4 z-40 inline-flex items-center gap-2 rounded-full bg-brand px-4 py-3 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-[1.03] hover:bg-brand/95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
          isDetail ? 'bottom-20 lg:bottom-6' : 'bottom-5'
        }`}
      >
        <MessageCircle className="size-4 shrink-0" aria-hidden="true" />
        <span>{c.floatBtn}</span>
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="quick-ask-title"
        className="m-auto w-[min(92vw,30rem)] rounded-3xl border border-line bg-card p-0 text-ink shadow-xl backdrop:bg-black/40 backdrop:backdrop-blur-xs"
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
          <div>
            <h2 id="quick-ask-title" className="text-lg font-bold">{c.title}</h2>
            <p className="mt-1 text-xs leading-relaxed text-muted">{subject || c.sub}</p>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label={c.close}
            className="btn btn-ghost size-9 shrink-0 p-0"
          >
            <X className="size-4" />
          </button>
        </div>

        {status === 'done' ? (
          <div className="p-6 text-center">
            <CircleCheck className="mx-auto size-11 text-brand" aria-hidden="true" />
            <h3 className="mt-3 text-lg font-semibold">{c.doneTitle}</h3>
            <p className="mt-2 text-sm text-muted">{c.doneDesc}</p>
            <button type="button" onClick={() => dialogRef.current?.close()} className="btn btn-primary mt-5 w-full">
              {c.close}
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate className="space-y-4 p-6">
            <div>
              <label htmlFor="qa-name" className="field-label">{c.name}</label>
              <input id="qa-name" name="full_name" required minLength={3} maxLength={120} className="field" placeholder={c.namePh} />
            </div>
            <div>
              <label htmlFor="qa-email" className="field-label">{c.email}</label>
              <input id="qa-email" name="email" type="email" required className="field" placeholder={c.emailPh} />
            </div>
            <div>
              <label htmlFor="qa-phone" className="field-label">{c.phone}</label>
              <input id="qa-phone" name="phone" type="tel" maxLength={25} className="field" placeholder={c.phonePh} />
            </div>
            <div>
              <label htmlFor="qa-msg" className="field-label">{c.msg}</label>
              <textarea id="qa-msg" name="message" required minLength={5} maxLength={1500} rows={3} className="field resize-y" placeholder={c.msgPh} />
            </div>
            <label className="flex items-start gap-2.5 text-xs leading-relaxed text-muted">
              <input type="checkbox" name="kvkk" required className="check mt-0.5" />
              <span>
                {c.kvkkBefore}
                <Link to="/kvkk" onClick={() => dialogRef.current?.close()} className="font-medium text-ink underline hover:text-brand">
                  {c.kvkkLink}
                </Link>
                {c.kvkkAfter}
              </span>
            </label>

            {status === 'error' && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}

            <button type="submit" disabled={status === 'sending'} className="btn btn-primary h-11 w-full">
              {status === 'sending' && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
              {status === 'sending' ? c.sending : c.submit}
            </button>

            <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-muted">
              <span className="inline-flex items-center gap-1"><Mail className="size-3 text-brand" /> e.asena@ferahla.com</span>
              <span className="inline-flex items-center gap-1"><Phone className="size-3 text-brand" /> 0216 335 21 93</span>
            </p>
          </form>
        )}
      </dialog>
    </>
  )
}
