import { forwardRef, useImperativeHandle, useRef, useState } from 'react'
import { X, CircleCheck, LoaderCircle } from 'lucide-react'
import { createHostApplication } from '../lib/api'
import { useDialogLightDismiss } from '../lib/dialogFallback'
import { withBase } from '../lib/basePath'
import { useI18n } from '../i18n/i18nContextObj'
import { localizePath } from '../i18n/config'

const HostApplicationDialog = forwardRef(function HostApplicationDialog(_, ref) {
  const { lang, t } = useI18n()
  const dialogRef = useRef(null)
  const [status, setStatus] = useState('idle') // idle | sending | done | error
  const [error, setError] = useState('')

  useImperativeHandle(ref, () => ({
    showModal: () => dialogRef.current?.showModal(),
    close: () => dialogRef.current?.close(),
  }))
  useDialogLightDismiss(dialogRef)

  const close = () => dialogRef.current?.close()

  async function onSubmit(e) {
    e.preventDefault()
    const form = e.currentTarget
    if (!form.reportValidity()) return
    const f = new FormData(form)
    setStatus('sending')
    setError('')
    const res = await createHostApplication({
      applicant_type: f.get('applicant_type'),
      full_name: f.get('full_name').trim(),
      email: f.get('email').trim(),
      phone: f.get('phone').trim() || null,
      city: f.get('city').trim() || null,
      website: f.get('website').trim() || null,
      message: f.get('message').trim() || null,
      kvkk_consent: f.get('kvkk') === 'on',
    })
    if (res.ok) {
      setStatus('done')
      form.reset()
    } else {
      setStatus('error')
      setError(t.hostApp.errMsg)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      id="host-application-dialog"
      aria-labelledby="host-dialog-title"
      closedby="any"
      onClose={() => setStatus((s) => (s === 'done' ? 'idle' : s))}
      className="m-auto w-[min(100%-2rem,40rem)] max-h-[90dvh] overflow-y-auto rounded-3xl border border-line bg-card p-0 text-ink shadow-lift"
    >
      <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-line bg-card px-6 py-5">
        <div>
          <p className="eyebrow">{t.hostApp.eyebrow}</p>
          <h1 id="host-dialog-title" className="mt-1 text-xl font-semibold">{t.hostApp.title}</h1>
        </div>
        <button type="button" onClick={close} className="btn btn-ghost -mr-2 px-2" aria-label={t.hostApp.closeAria}>
          <X className="size-5" />
        </button>
      </div>

      {status === 'done' ? (
        <div className="px-6 py-12 text-center" role="status">
          <CircleCheck className="mx-auto size-12 text-brand" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-semibold">{t.hostApp.doneTitle}</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
            {t.hostApp.doneText}
          </p>
          <button type="button" onClick={close} className="btn btn-primary mt-6">{t.hostApp.ok}</button>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="grid gap-4 px-6 py-6 sm:grid-cols-2">
          <fieldset className="sm:col-span-2">
            <legend className="field-label">{t.hostApp.typeLabel}</legend>
            <div className="grid grid-cols-2 gap-3">
              {t.hostApp.types.map((item, i) => (
                <label
                  key={item.value}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border border-line px-4 py-3 text-sm font-medium transition-colors has-[:checked]:border-brand has-[:checked]:bg-brand-soft has-[:checked]:text-brand"
                >
                  <input type="radio" name="applicant_type" value={item.value} defaultChecked={i === 0} className="accent-brand" />
                  {item.label}
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="ha-name" className="field-label">{t.hostApp.name}</label>
            <input id="ha-name" name="full_name" required minLength={3} maxLength={120} autoComplete="name" className="field" autoFocus />
            <p className="field-error">{t.hostApp.nameErr}</p>
          </div>
          <div>
            <label htmlFor="ha-email" className="field-label">{t.hostApp.email}</label>
            <input id="ha-email" name="email" type="email" required autoComplete="email" className="field" placeholder={t.hostApp.emailPh} />
            <p className="field-error">{t.hostApp.emailErr}</p>
          </div>
          <div>
            <label htmlFor="ha-phone" className="field-label">{t.hostApp.phone}</label>
            <input id="ha-phone" name="phone" type="tel" autoComplete="tel" maxLength={25} className="field" placeholder="+90 5xx xxx xx xx" />
          </div>
          <div>
            <label htmlFor="ha-city" className="field-label">{t.hostApp.city}</label>
            <input id="ha-city" name="city" maxLength={80} autoComplete="address-level2" className="field" placeholder={t.hostApp.cityPh} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ha-web" className="field-label">{t.hostApp.web}</label>
            <input id="ha-web" name="website" maxLength={200} className="field" placeholder="instagram.com/..." />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ha-msg" className="field-label">{t.hostApp.msg}</label>
            <textarea id="ha-msg" name="message" rows={4} maxLength={2000} className="field resize-y" placeholder={t.hostApp.msgPh} />
          </div>
          <label className="flex items-start gap-3 text-sm text-muted sm:col-span-2">
            <input type="checkbox" name="kvkk" required className="check mt-0.5" />
            <span>
              {t.hostApp.kvkkBefore}
              <a href={withBase(localizePath('/kvkk', lang))} target="_blank" rel="noreferrer" className="font-medium text-ink underline hover:text-brand">
                {t.hostApp.kvkkLink}
              </a>
              {t.hostApp.kvkkAfter}
            </span>
          </label>
          {status === 'error' && (
            <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 sm:col-span-2">{error}</p>
          )}
          <div className="flex flex-col-reverse gap-3 sm:col-span-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={close} className="btn btn-outline">{t.hostApp.cancel}</button>
            <button type="submit" className="btn btn-primary" disabled={status === 'sending'}>
              {status === 'sending' && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
              {t.hostApp.submit}
            </button>
          </div>
        </form>
      )}
    </dialog>
  )
})

export default HostApplicationDialog
