// Favourites, compare and account pages.
import { useEffect, useMemo, useState } from 'react'
import { useApp } from '../state/AppContext.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { specFields, formatSpec } from '../lib/specs.js'
import { ProductGrid, PriceTag } from '../components/ProductCard.jsx'
import { EmptyState } from '../components/Filters.jsx'
import { AuthForm } from '../components/Auth.jsx'
import { SmartImage } from '../components/SmartImage.jsx'
import { Icon } from '../components/Icon.jsx'

function PageHead({ title, children }) {
  const { t } = useI18n()
  return (
    <section className="pagehead">
      <div className="wrap">
        <nav className="crumbs" aria-label="breadcrumb">
          <a href="#/">{t('nav.home')}</a>
          <Icon name="chevronRight" size={14} />
          <span>{title}</span>
        </nav>
        <h1 className="h1">{title}</h1>
        {children}
      </div>
    </section>
  )
}

export function FavoritesPage() {
  const { session, favorites, visibleProducts, openAuth } = useApp()
  const { t } = useI18n()
  const items = useMemo(() => visibleProducts.filter((p) => favorites.has(p.id)), [visibleProducts, favorites])

  return (
    <>
      <PageHead title={t('fav.title')} />
      <div className="wrap page">
        {!session ? (
          <EmptyState icon="heart" title={t('fav.loginT')} text={t('fav.login')}>
            <div className="row gap-s center-row">
              <button type="button" className="btn btn--primary" onClick={() => openAuth({ tab: 'login' })}>{t('auth.login')}</button>
              <button type="button" className="btn btn--ghost" onClick={() => openAuth({ tab: 'signup' })}>{t('auth.signup')}</button>
            </div>
          </EmptyState>
        ) : (
          <ProductGrid
            products={items}
            empty={
              <EmptyState icon="heart" title={t('fav.emptyT')} text={t('fav.empty')}>
                <a className="btn btn--primary" href="#/catalog">{t('home.browse')}</a>
              </EmptyState>
            }
          />
        )}
      </div>
    </>
  )
}

// Which value counts as "best" in a comparison row.
const BEST = { price: 'min', mileage: 'min', year: 'max', power: 'max', warranty: 'max', stock: 'max' }

export function ComparePage() {
  const { compareItems, removeCompare, clearCompare, catById, kindOf } = useApp()
  const { t, tr, lang } = useI18n()

  if (!compareItems.length) {
    return (
      <>
        <PageHead title={t('cmp.title')} />
        <div className="wrap page">
          <EmptyState icon="compare" title={t('cmp.emptyT')} text={t('cmp.empty')}>
            <a className="btn btn--primary" href="#/catalog">{t('home.browse')}</a>
          </EmptyState>
        </div>
      </>
    )
  }

  const kinds = [...new Set(compareItems.map(kindOf))]
  const fields = []
  kinds.forEach((k) => specFields(k).forEach((f) => { if (!fields.some((x) => x.key === f.key)) fields.push(f) }))

  const bestIndex = (key, values) => {
    const dir = BEST[key]
    const nums = values.map((v) => (v === '' || v === null || v === undefined ? null : Number(v)))
    const valid = nums.filter((v) => v !== null && !Number.isNaN(v))
    if (!dir || valid.length < 2 || new Set(valid).size < 2) return -1
    const target = dir === 'min' ? Math.min(...valid) : Math.max(...valid)
    return nums.indexOf(target)
  }

  const priceBest = bestIndex('price', compareItems.map((p) => p.price))
  const rows = fields
    .map((f) => {
      const raw = compareItems.map((p) => p.specs?.[f.key])
      const cells = compareItems.map((p) => formatSpec(f, p.specs?.[f.key], lang))
      if (cells.every((c) => !c)) return null
      return { key: f.key, label: tr(f.label), cells, best: bestIndex(f.key, raw) }
    })
    .filter(Boolean)

  return (
    <>
      <PageHead title={t('cmp.title')}>
        <div className="row gap-s">
          <span className="muted">{t('cmp.selected', { n: compareItems.length })}</span>
          <button type="button" className="linkbtn" onClick={clearCompare}>{t('cmp.clear')}</button>
        </div>
      </PageHead>
      <div className="wrap page">
        {compareItems.length < 2 && <p className="notice"><Icon name="info" size={18} /> {t('cmp.addOne')}</p>}
        <div className="cmp scroll">
          <table className="cmp__table">
            <thead>
              <tr>
                <th scope="col" className="cmp__corner" />
                {compareItems.map((p) => (
                  <th scope="col" key={p.id}>
                    <div className="cmp__head">
                      <a href={`#/item/${p.id}`} className="cmp__img">
                        <SmartImage src={p.images?.[0]} alt={tr(p.title)} width={480} kind={kindOf(p)} />
                      </a>
                      <a href={`#/item/${p.id}`} className="cmp__title">{tr(p.title)}</a>
                      <button type="button" className="linkbtn small" onClick={() => removeCompare(p.id)}>
                        <Icon name="close" size={14} /> {t('cmp.remove')}
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">{t('cmp.price')}</th>
                {compareItems.map((p, i) => (
                  <td key={p.id} className={i === priceBest ? 'is-best' : ''}>
                    <PriceTag product={p} kind={kindOf(p)} />
                    {i === priceBest && <span className="best">{t('cmp.best')}</span>}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row">{t('cmp.dept')}</th>
                {compareItems.map((p) => <td key={p.id}>{tr(catById[p.categoryId]?.name)}</td>)}
              </tr>
              {rows.map((r) => (
                <tr key={r.key}>
                  <th scope="row">{r.label}</th>
                  {r.cells.map((c, i) => (
                    <td key={i} className={i === r.best ? 'is-best' : ''}>
                      {c || <span className="muted">—</span>}
                      {i === r.best && <span className="best">{t('cmp.best')}</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

export function AccountPage() {
  const { session, api, toast, toastError, isAdmin, favorites, compare, mode } = useApp()
  const { t } = useI18n()
  const [name, setName] = useState(session?.profile?.name || '')
  const [busy, setBusy] = useState(false)

  useEffect(() => setName(session?.profile?.name || ''), [session?.profile?.name])

  if (!session) {
    return (
      <>
        <PageHead title={t('acc.title')} />
        <div className="wrap page narrow">
          <div className="panel">
            <AuthForm />
          </div>
        </div>
      </>
    )
  }

  const save = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      await api.updateProfile({ name })
      toast(t('acc.saved'))
    } catch (err) {
      toastError(err)
    } finally {
      setBusy(false)
    }
  }

  const logout = async () => {
    try {
      await api.signOut()
      toast(t('auth.loggedOut'))
    } catch (err) {
      toastError(err)
    }
  }

  return (
    <>
      <PageHead title={t('acc.title')} />
      <div className="wrap page narrow">
        <div className="panel account">
          <div className="account__top">
            <span className="avatar avatar--lg">{(session.profile?.name || session.user.email).charAt(0).toUpperCase()}</span>
            <div>
              <strong>{session.profile?.name || session.user.email}</strong>
              <p className="small muted">{t('acc.signedIn', { email: session.user.email })}</p>
              <span className={`chip ${isAdmin ? 'chip--accent' : ''}`}>{t('acc.role')}: {isAdmin ? t('acc.admin') : t('acc.user')}</span>
            </div>
          </div>

          <form onSubmit={save} className="account__form">
            <label className="field">
              <span>{t('auth.name')}</span>
              <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
            </label>
            <button type="submit" className="btn btn--primary" disabled={busy}>{busy ? t('c.saving') : t('c.save')}</button>
          </form>

          <div className="account__links">
            <a href="#/favorites" className="linkcard"><Icon name="heart" /> {t('acc.favs')} <span className="count count--inline">{favorites.size}</span></a>
            <a href="#/compare" className="linkcard"><Icon name="compare" /> {t('acc.compare')} <span className="count count--inline">{compare.length}</span></a>
            {isAdmin && <a href="#/admin" className="linkcard linkcard--accent"><Icon name="sliders" /> {t('acc.toAdmin')}</a>}
          </div>

          <button type="button" className="btn btn--ghost" onClick={logout}><Icon name="logout" size={18} /> {t('auth.logout')}</button>
          {mode === 'demo' && <p className="small muted mt-s">{t('auth.demo')}</p>}
        </div>
      </div>
    </>
  )
}
