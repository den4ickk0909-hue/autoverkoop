// Quick contact / viewing / test drive / appointment request.
import { useEffect, useState } from 'react'
import { useApp } from '../state/AppContext.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { config } from '../lib/config.js'
import { todayISO } from '../lib/format.js'
import { Modal } from './Modal.jsx'
import { Icon } from './Icon.jsx'
import { SmartImage } from './SmartImage.jsx'

export function typesFor(kind) {
  if (kind === 'car') return ['viewing', 'testdrive', 'question']
  if (kind === 'service') return ['appointment', 'question']
  if (kind === 'part') return ['order', 'question']
  return ['question']
}

export function InquiryModal() {
  const { inquiry, closeInquiry, api, session, kindOf, toastError } = useApp()
  const { t, tr } = useI18n()
  const open = !!inquiry
  const product = inquiry?.product || null
  const kind = product ? kindOf(product) : null
  const types = typesFor(kind)

  const [type, setType] = useState('question')
  const [form, setForm] = useState({ name: '', email: '', phone: '', date: '', message: '', company: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  useEffect(() => {
    if (!open) return
    setType(inquiry.type && types.includes(inquiry.type) ? inquiry.type : types[0])
    setForm({
      name: session?.profile?.name || '',
      email: session?.user?.email || '',
      phone: '',
      date: '',
      message: inquiry.message || (product ? t('inq.prefill', { title: tr(product.title) }) : ''),
      company: '',
    })
    setError('')
    setSent(false)
    setBusy(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const needsDate = ['viewing', 'testdrive', 'appointment'].includes(type)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.name.trim()) return setError(t('inq.needName'))
    if (!form.email.trim() && !form.phone.trim()) return setError(t('inq.needContact'))
    if (form.company) { setSent(true); return } // honeypot: bots fill hidden fields
    setBusy(true)
    try {
      await api.createInquiry({
        productId: product?.id || null,
        productTitle: product ? tr(product.title) : null,
        type,
        name: form.name.trim().slice(0, 120),
        email: form.email.trim().slice(0, 200),
        phone: form.phone.trim().slice(0, 40),
        preferredDate: needsDate && form.date ? form.date : null,
        message: form.message.trim().slice(0, 2000),
      })
      setSent(true)
    } catch (err) {
      toastError(err)
    } finally {
      setBusy(false)
    }
  }

  const c = config.company
  const wa = (c.whatsapp || '').replace(/\D/g, '')
  const tel = (c.phone || '').replace(/[^\d+]/g, '')
  const waText = encodeURIComponent(product ? t('inq.prefill', { title: tr(product.title) }) : '')

  return (
    <Modal open={open} onClose={closeInquiry} title={sent ? t('inq.sentT') : t('inq.' + type)} size="md" variant="sheet">
      {open && (
        <div className="modal__body">
          {product && (
            <div className="inq__product">
              <SmartImage src={product.images?.[0]} alt="" width={200} kind={kind} />
              <div>
                <span className="muted small">{t('inq.about')}</span>
                <strong>{tr(product.title)}</strong>
              </div>
            </div>
          )}

          {sent ? (
            <div className="done">
              <span className="done__icon"><Icon name="check" size={28} strokeWidth={2.4} /></span>
              <p>{t('inq.sent', { name: form.name.trim().split(' ')[0] })}</p>
              <button type="button" className="btn btn--primary" onClick={closeInquiry} data-autofocus>{t('c.close')}</button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              {types.length > 1 && (
                <div className="seg seg--block mb-m" role="radiogroup" aria-label={t('inq.question')}>
                  {types.map((ty) => (
                    <button key={ty} type="button" role="radio" aria-checked={type === ty} className={type === ty ? 'on' : ''} onClick={() => setType(ty)}>
                      {t('inq.typeShort.' + ty)}
                    </button>
                  ))}
                </div>
              )}
              <div className="form-grid">
                <label className="field">
                  <span>{t('inq.name')} *</span>
                  <input value={form.name} onChange={set('name')} autoComplete="name" required data-autofocus />
                </label>
                <label className="field">
                  <span>{t('inq.email')}</span>
                  <input type="email" value={form.email} onChange={set('email')} autoComplete="email" inputMode="email" />
                </label>
                <label className="field">
                  <span>{t('inq.phone')}</span>
                  <input type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" inputMode="tel" />
                </label>
                {needsDate && (
                  <label className="field">
                    <span>{t('inq.date')}</span>
                    <input type="date" value={form.date} min={todayISO()} onChange={set('date')} />
                  </label>
                )}
                <label className="field field--full">
                  <span>{t('inq.message')}</span>
                  <textarea rows={4} value={form.message} onChange={set('message')} maxLength={2000} />
                </label>
                <label className="hp" aria-hidden="true">
                  Company <input tabIndex={-1} autoComplete="off" value={form.company} onChange={set('company')} />
                </label>
              </div>
              {error && <p className="form-error" role="alert">{error}</p>}
              <button type="submit" className="btn btn--primary btn--block mt-m" disabled={busy}>
                {busy ? t('c.saving') : t('inq.send')} <Icon name="arrowRight" size={18} />
              </button>
              <p className="small muted mt-s">{t('inq.privacy')}</p>

              {(tel || wa) && (
                <div className="inq__direct">
                  <span className="small muted">{t('inq.direct')}</span>
                  <div className="row gap-s wrap-row">
                    {tel && <a className="btn btn--ghost btn--sm" href={`tel:${tel}`}><Icon name="phone" size={16} /> {c.phone}</a>}
                    {wa && <a className="btn btn--ghost btn--sm" href={`https://wa.me/${wa}?text=${waText}`} target="_blank" rel="noreferrer"><Icon name="chat" size={16} /> {t('p.whatsapp')}</a>}
                  </div>
                </div>
              )}
            </form>
          )}
        </div>
      )}
    </Modal>
  )
}
