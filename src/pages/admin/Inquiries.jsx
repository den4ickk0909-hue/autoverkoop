// Admin: requests sent through the contact / viewing form.
import { useCallback, useEffect, useState } from 'react'
import { useApp } from '../../state/AppContext.jsx'
import { useI18n } from '../../lib/i18n.jsx'
import { dateTime, dateOnly } from '../../lib/format.js'
import { Icon } from '../../components/Icon.jsx'

const TYPE_ICON = { question: 'chat', viewing: 'calendar', testdrive: 'car', appointment: 'calendar', order: 'box' }

export function InquiriesAdmin() {
  const { api, toast, toastError, askConfirm } = useApp()
  const { t, lang } = useI18n()
  const [items, setItems] = useState(null)
  const [filter, setFilter] = useState('new')

  const load = useCallback(async () => {
    try {
      setItems(await api.listInquiries())
    } catch (e) {
      toastError(e)
      setItems([])
    }
  }, [api, toastError])

  useEffect(() => { load() }, [load])

  const setStatus = async (q, status) => {
    try {
      await api.updateInquiry(q.id, { status })
      await load()
    } catch (e) {
      toastError(e)
    }
  }

  const remove = async (q) => {
    if (!(await askConfirm({ title: t('c.delete'), text: t('req.deleteQ'), danger: true, okLabel: t('c.delete') }))) return
    try {
      await api.deleteInquiry(q.id)
      await load()
      toast(t('req.deleted'))
    } catch (e) {
      toastError(e)
    }
  }

  const list = (items || []).filter((q) => filter === 'all' || (filter === 'new' ? q.status !== 'done' : q.status === 'done'))
  const nNew = (items || []).filter((q) => q.status !== 'done').length

  return (
    <>
      <div className="admin__head">
        <h1 className="h2">{t('adm.inquiries')}</h1>
        <div className="seg seg--sm">
          {[['new', `${t('req.new')} (${nNew})`], ['done', t('req.done')], ['all', t('req.all')]].map(([k, label]) => (
            <button key={k} type="button" className={filter === k ? 'on' : ''} onClick={() => setFilter(k)} aria-pressed={filter === k}>{label}</button>
          ))}
        </div>
      </div>

      {items === null && <p className="muted">{t('c.loading')}</p>}
      {items && list.length === 0 && <div className="panel"><p className="muted">{t('req.none')}</p></div>}

      <ul className="reqlist">
        {list.map((q) => (
          <li key={q.id} className={`req ${q.status === 'done' ? 'is-done' : ''}`}>
            <div className="req__head">
              <span className="chip"><Icon name={TYPE_ICON[q.type] || 'chat'} size={14} /> {t('inq.typeShort.' + q.type)}</span>
              <span className={`chip ${q.status === 'done' ? '' : 'chip--accent'}`}>{q.status === 'done' ? t('req.done') : t('req.new')}</span>
              <span className="small muted grow">{dateTime(q.createdAt, lang)}</span>
            </div>
            <strong className="req__name">{q.name}</strong>
            <div className="req__contact">
              {q.email && <a href={`mailto:${q.email}`}><Icon name="mail" size={16} /> {q.email}</a>}
              {q.phone && <a href={`tel:${q.phone.replace(/[^\d+]/g, '')}`}><Icon name="phone" size={16} /> {q.phone}</a>}
              {q.preferredDate && <span><Icon name="calendar" size={16} /> {t('req.date', { date: dateOnly(q.preferredDate, lang) })}</span>}
            </div>
            {q.productTitle && (
              <p className="small">
                <Icon name="tag" size={14} />{' '}
                {q.productId ? <a href={`#/item/${q.productId}`}>{q.productTitle}</a> : q.productTitle}
              </p>
            )}
            {q.message && <p className="req__msg">{q.message}</p>}
            <div className="row gap-s">
              {q.status === 'done' ? (
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => setStatus(q, 'new')}><Icon name="inbox" size={16} /> {t('req.reopen')}</button>
              ) : (
                <button type="button" className="btn btn--primary btn--sm" onClick={() => setStatus(q, 'done')}><Icon name="check" size={16} /> {t('req.markDone')}</button>
              )}
              <button type="button" className="btn btn--ghost btn--sm btn--danger-text" onClick={() => remove(q)}><Icon name="trash" size={16} /> {t('c.delete')}</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
