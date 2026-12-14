// Admin area: access check, navigation and dashboard.
import { useEffect, useState } from 'react'
import { useApp } from '../../state/AppContext.jsx'
import { useI18n } from '../../lib/i18n.jsx'
import { dateTime } from '../../lib/format.js'
import { AuthForm } from '../../components/Auth.jsx'
import { Icon } from '../../components/Icon.jsx'
import { DepartmentsAdmin } from './Departments.jsx'
import { ProductsAdmin, ProductEditor } from './Products.jsx'
import { InquiriesAdmin } from './Inquiries.jsx'

export function AdminPage({ parts }) {
  const { session, isAdmin, api, toastError } = useApp()
  const { t } = useI18n()
  const section = parts[1] || ''

  useEffect(() => {
    document.title = `${t('adm.title')} · AutoVerkoop`
    return () => { document.title = 'AutoVerkoop' }
  }, [t])

  if (!session) {
    return (
      <div className="wrap page narrow">
        <div className="panel">
          <h1 className="h2 mb-s"><Icon name="sliders" /> {t('adm.onlyAdmins')}</h1>
          <AuthForm reason={t('auth.reasonAdmin')} />
        </div>
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div className="wrap page narrow">
        <div className="panel">
          <h1 className="h2 mb-s"><Icon name="sliders" /> {t('adm.onlyAdmins')}</h1>
          <p className="muted">{t('adm.notAdmin', { email: session.user.email })}</p>
          <button type="button" className="btn btn--ghost mt-m" onClick={() => api.signOut().catch(toastError)}>
            <Icon name="logout" size={18} /> {t('auth.logout')}
          </button>
        </div>
      </div>
    )
  }

  const nav = [
    { key: '', icon: 'dashboard', label: t('adm.dashboard') },
    { key: 'categories', icon: 'layers', label: t('adm.depts') },
    { key: 'products', icon: 'box', label: t('adm.products') },
    { key: 'inquiries', icon: 'inbox', label: t('adm.inquiries') },
  ]

  return (
    <div className="admin wrap">
      <nav className="admin__nav" aria-label={t('adm.title')}>
        <span className="admin__brand"><Icon name="sliders" size={18} /> {t('adm.title')}</span>
        {nav.map((n) => (
          <a key={n.key} href={`#/admin${n.key ? '/' + n.key : ''}`} className={section === n.key ? 'on' : ''}>
            <Icon name={n.icon} size={18} /> <span>{n.label}</span>
          </a>
        ))}
        <a href="#/" className="admin__site"><Icon name="external" size={18} /> <span>{t('adm.site')}</span></a>
      </nav>
      <div className="admin__main">
        {section === '' && <Dashboard />}
        {section === 'categories' && <DepartmentsAdmin />}
        {section === 'products' && (parts[2] ? <ProductEditor id={parts[2]} /> : <ProductsAdmin />)}
        {section === 'inquiries' && <InquiriesAdmin />}
      </div>
    </div>
  )
}

function Dashboard() {
  const { api, mode, cloudError, products, categories, reload, toast, toastError, askConfirm } = useApp()
  const { t, lang } = useI18n()
  const [inquiries, setInquiries] = useState(null)
  const [users, setUsers] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let alive = true
    api.listInquiries().then((list) => alive && setInquiries(list)).catch(() => alive && setInquiries([]))
    api.countUsers().then((n) => alive && setUsers(n)).catch(() => alive && setUsers(null))
    return () => { alive = false }
  }, [api])

  const stats = [
    { icon: 'box', label: t('adm.statProducts'), value: products.length, href: '#/admin/products' },
    { icon: 'eye', label: t('adm.statPublished'), value: products.filter((p) => p.published !== false).length, href: '#/admin/products' },
    { icon: 'layers', label: t('adm.statDepts'), value: categories.length, href: '#/admin/categories' },
    { icon: 'inbox', label: t('adm.statNew'), value: inquiries ? inquiries.filter((q) => q.status !== 'done').length : '…', href: '#/admin/inquiries', accent: true },
    { icon: 'user', label: t('adm.statUsers'), value: users ?? '—' },
  ]

  const importSeed = async () => {
    setBusy(true)
    try {
      await api.importSeed()
      await reload()
      toast(t('adm.imported'))
    } catch (e) {
      toastError(e)
    } finally {
      setBusy(false)
    }
  }

  const reset = async () => {
    if (!(await askConfirm({ title: t('adm.reset'), text: t('adm.resetQ'), danger: true, okLabel: t('adm.reset') }))) return
    try {
      await api.resetDemo()
      await reload()
      toast(t('adm.resetDone'))
    } catch (e) {
      toastError(e)
    }
  }

  return (
    <>
      <div className="admin__head">
        <h1 className="h2">{t('adm.dashboard')}</h1>
        <div className="row gap-s wrap-row">
          <a className="btn btn--ghost btn--sm" href="#/admin/categories"><Icon name="plus" size={16} /> {t('adm.newDept')}</a>
          <a className="btn btn--primary btn--sm" href="#/admin/products/new"><Icon name="plus" size={16} /> {t('adm.newProduct')}</a>
        </div>
      </div>

      {cloudError && (
        <p className="notice notice--warn"><Icon name="alert" size={18} /> {cloudError === 'secret-key' ? t('adm.secretKey') : t('adm.cloudError')}</p>
      )}

      <div className="stats">
        {stats.map((s) => {
          const Tag = s.href ? 'a' : 'div'
          return (
            <Tag key={s.label} href={s.href} className={`stat ${s.accent ? 'stat--accent' : ''}`}>
              <Icon name={s.icon} size={20} />
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </Tag>
          )
        })}
      </div>

      <div className="admin__cols">
        <section className="panel">
          {mode === 'demo' ? (
            <>
              <h2 className="h4"><span className="mode mode--demo"><span className="mode__dot" /> {t('adm.demoT')}</span></h2>
              <p className="muted">{t('adm.demo')}</p>
              <button type="button" className="btn btn--ghost btn--sm mt-s" onClick={reset}><Icon name="trash" size={16} /> {t('adm.reset')}</button>
            </>
          ) : (
            <>
              <h2 className="h4"><span className="mode mode--cloud"><span className="mode__dot" /> {t('adm.cloudT')}</span></h2>
              <p className="muted">{t('adm.cloud')}</p>
              {categories.length === 0 && (
                <div className="notice mt-s">
                  <div>
                    <strong>{t('adm.emptyT')}</strong>
                    <p className="small">{t('adm.empty')}</p>
                    <button type="button" className="btn btn--primary btn--sm mt-s" onClick={importSeed} disabled={busy}>
                      <Icon name="upload" size={16} /> {busy ? t('c.loading') : t('adm.import')}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>

        <section className="panel">
          <div className="row row--between">
            <h2 className="h4">{t('adm.inquiries')}</h2>
            <a className="link-arrow small" href="#/admin/inquiries">{t('c.viewAll')} <Icon name="arrowRight" size={16} /></a>
          </div>
          {inquiries === null && <p className="muted">{t('c.loading')}</p>}
          {inquiries && inquiries.length === 0 && <p className="muted">{t('req.none')}</p>}
          <ul className="minilist">
            {(inquiries || []).slice(0, 5).map((q) => (
              <li key={q.id}>
                <span className={`dot ${q.status === 'done' ? '' : 'dot--on'}`} />
                <span className="grow">
                  <strong>{q.name}</strong> · {t('inq.typeShort.' + q.type)}
                  {q.productTitle && <span className="muted"> · {q.productTitle}</span>}
                </span>
                <span className="small muted">{dateTime(q.createdAt, lang)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}
