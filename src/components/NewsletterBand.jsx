import { useState } from 'react'
import { Mail, CircleCheck, LoaderCircle } from 'lucide-react'
import { subscribeNewsletter } from '../lib/api'
import { Link } from '../lib/router'

export default function NewsletterBand() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle') // idle | sending | done | duplicate | error

  async function onSubmit(e) {
    e.preventDefault()
    if (!e.currentTarget.reportValidity()) return
    setStatus('sending')
    const res = await subscribeNewsletter(email)
    if (res.ok) {
      setStatus(res.duplicate ? 'duplicate' : 'done')
      setEmail('')
    } else {
      setStatus('error')
    }
  }

  return (
    <section className="container-x pt-20" aria-labelledby="newsletter-title">
      <div className="card paper flex flex-col items-start justify-between gap-8 p-7 sm:p-10 lg:flex-row lg:items-center">
        <div className="max-w-xl">
          <p className="eyebrow">Aylık seçki & erken kayıt</p>
          <h2 id="newsletter-title" className="mt-2 text-2xl font-bold sm:text-3xl">
            Yeni inzivalardan ilk sen haberdar ol
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Ayda yalnızca bir kez: yeni açılan kamplar, sınırlı kontenjanlı erken kayıt fırsatları ve sezon seçkisi. Spam yok.
          </p>
        </div>

        <div className="w-full max-w-md">
          {status === 'done' || status === 'duplicate' ? (
            <div role="status" className="flex items-center gap-3 rounded-2xl border border-brand/25 bg-brand-soft px-5 py-4 text-sm font-medium text-brand">
              <CircleCheck className="size-5 shrink-0" aria-hidden="true" />
              <span>
                {status === 'duplicate'
                  ? 'Bu e-posta zaten bülten listemizde kayıtlı.'
                  : 'Aramıza hoş geldin! Yeni seçkilerde görüşmek üzere.'}
              </span>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="space-y-2.5">
              <div className="flex flex-col gap-2 sm:flex-row">
                <label htmlFor="newsletter-email" className="sr-only">E-posta adresin</label>
                <div className="relative flex-1">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
                  <input
                    id="newsletter-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ornek@eposta.com"
                    autoComplete="email"
                    className="field pl-10"
                  />
                </div>
                <button type="submit" id="newsletter-submit" className="btn btn-primary shrink-0" disabled={status === 'sending'}>
                  {status === 'sending' && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
                  Katıl
                </button>
              </div>
              {status === 'error' && (
                <p role="alert" className="text-xs font-medium text-red-700">
                  Kaydınız alınamadı. Geçerli bir e-posta adresiyle tekrar deneyin.
                </p>
              )}
              <p className="text-xs text-muted">
                Katılarak <Link to="/kvkk" className="underline hover:text-brand">KVKK Aydınlatma Metni</Link>’ni onaylamış olursun.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
