import { useMemo, useState } from 'react'
import { useApp } from '../state/AppContext.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { navigate, useRoute } from '../lib/router.js'
import { applyFilters, activeFilterCount } from '../lib/search.js'
import { optionLabel } from '../lib/specs.js'
import { Filters, EmptyState } from '../components/Filters.jsx'
import { ProductGrid } from '../components/ProductCard.jsx'
import { Modal } from '../components/Modal.jsx'
import { Icon } from '../components/Icon.jsx'
import { NotFoundPage } from './NotFound.jsx'

const SORTS = ['newest', 'priceAsc', 'priceDesc', 'yearDesc', 'kmAsc']

export function CatalogPage({ slug }) {
  const route = useRoute()
  const query = route.query
  const { visibleProducts, catBySlug, catById, categories, kindOf } = useApp()
  const { t, tr, lang, money, num } = useI18n()
  const [sheet, setSheet] = useState(false)
  const category = slug ? catBySlug[slug] : null

  const scope = useMemo(
    () => (category ? visibleProducts.filter((p) => p.categoryId === category.id) : visibleProducts),
    [visibleProducts, category],
  )
  const results = useMemo(
    () => applyFilters(visibleProducts, { category, query, catById, kindOf }),
    [visibleProducts, category, query, catById, kindOf],
  )

  if (slug && !category) return <NotFoundPage />

  const setQuery = (patch) => {
    const next = { ...query, ...patch }
    Object.keys(next).forEach((k) => { if (next[k] === '' || next[k] === undefined) delete next[k] })
    navigate(route.path, { replace: true, params: next })
  }
  const clearAll = () => navigate(route.path, { replace: true, params: query.sort ? { sort: query.sort } : undefined })
  const nActive = activeFilterCount(query)
  const hasCars = scope.some((p) => kindOf(p) === 'car')
  const sorts = SORTS.filter((s) => hasCars || !['yearDesc', 'kmAsc'].includes(s))

  // Removable chips for every active filter.
  const chips = []
  if (query.q) chips.push({ k: 'q', label: `“${query.q}”` })
  if (query.min) chips.push({ k: 'min', label: `≥ ${money(query.min)}` })
  if (query.max) chips.push({ k: 'max', label: `≤ ${money(query.max)}` })
  if (query.make) chips.push({ k: 'make', label: query.make })
  if (query.ymin) chips.push({ k: 'ymin', label: `${t('f.year')} ≥ ${query.ymin}` })
  if (query.ymax) chips.push({ k: 'ymax', label: `${t('f.year')} ≤ ${query.ymax}` })
  if (query.km) chips.push({ k: 'km', label: `≤ ${num(query.km)} km` })
  ;(query.fuel || '').split(',').filter(Boolean).forEach((f) => chips.push({ k: 'fuel', v: f, label: optionLabel('fuel', f, lang) }))
  if (query.gear) chips.push({ k: 'gear', label: optionLabel('transmission', query.gear, lang) })
  ;(query.cond || '').split(',').filter(Boolean).forEach((c) => chips.push({ k: 'cond', v: c, label: optionLabel('condition', c, lang) }))
  if (query.fit) chips.push({ k: 'fit', label: `${t('f.fits')}: ${query.fit}` })

  const removeChip = (c) => {
    if (c.v) setQuery({ [c.k]: (query[c.k] || '').split(',').filter((x) => x !== c.v).join(',') })
    else setQuery({ [c.k]: '' })
  }

  const countText = results.length === 1 ? t('cat.result') : t('cat.results', { n: results.length })
  const keepQuery = (path) => '#' + path + (query.q ? `?q=${encodeURIComponent(query.q)}` : '')

  return (
    <>
      <section className="pagehead">
        <div className="wrap">
          <nav className="crumbs" aria-label="breadcrumb">
            <a href="#/">{t('nav.home')}</a>
            <Icon name="chevronRight" size={14} />
            {category ? <a href="#/catalog">{t('nav.catalog')}</a> : <span>{t('nav.catalog')}</span>}
            {category && <><Icon name="chevronRight" size={14} /><span>{tr(category.name)}</span></>}
          </nav>
          <h1 className="h1">{category ? tr(category.name) : t('nav.catalog')}</h1>
          <div className="deptbar" role="list">
            <a role="listitem" href={keepQuery('/catalog')} className={`deptchip ${!category ? 'on' : ''}`}>{t('cat.all')}</a>
            {categories.map((c) => (
              <a role="listitem" key={c.id} href={keepQuery(`/catalog/${encodeURIComponent(c.slug)}`)} className={`deptchip ${category?.id === c.id ? 'on' : ''}`}>
                <Icon name={c.icon} size={16} /> {tr(c.name)}
              </a>
            ))}
          </div>
        </div>
      </section>

      <div className="wrap catalog">
        <aside className="catalog__side" aria-label={t('f.title')}>
          <div className="catalog__sidehead">
            <h2 className="h4">{t('f.title')}</h2>
            {nActive > 0 && <button type="button" className="linkbtn" onClick={clearAll}>{t('f.clear')}</button>}
          </div>
          <Filters query={query} setQuery={setQuery} scope={scope} kindOf={kindOf} />
        </aside>

        <div className="catalog__main">
          <div className="toolbar">
            <p className="toolbar__count" aria-live="polite">{countText}</p>
            <button type="button" className="btn btn--ghost btn--sm show-md" onClick={() => setSheet(true)}>
              <Icon name="sliders" size={16} /> {t('f.title')}
              {nActive > 0 && <span className="count count--inline">{nActive}</span>}
            </button>
            <label className="sortsel">
              <span className="hide-xs">{t('cat.sort')}</span>
              <select value={query.sort || 'newest'} onChange={(e) => setQuery({ sort: e.target.value === 'newest' ? '' : e.target.value })}>
                {sorts.map((s) => <option key={s} value={s}>{t('sort.' + s)}</option>)}
              </select>
            </label>
          </div>

          {chips.length > 0 && (
            <div className="activechips">
              {chips.map((c) => (
                <button type="button" key={c.k + (c.v || '')} className="activechip" onClick={() => removeChip(c)}>
                  {c.label} <Icon name="close" size={14} />
                </button>
              ))}
              <button type="button" className="linkbtn" onClick={clearAll}>{t('f.clear')}</button>
            </div>
          )}

          <ProductGrid
            products={results}
            empty={
              <EmptyState title={t('cat.emptyT')} text={t('cat.empty')}>
                {nActive > 0 && <button type="button" className="btn btn--ghost" onClick={clearAll}>{t('f.clear')}</button>}
              </EmptyState>
            }
          />
        </div>
      </div>

      <Modal open={sheet} onClose={() => setSheet(false)} title={t('f.title')} variant="sheet" size="md">
        <div className="modal__body">
          <Filters query={query} setQuery={setQuery} scope={scope} kindOf={kindOf} />
        </div>
        <div className="modal__foot">
          {nActive > 0 && <button type="button" className="btn btn--ghost" onClick={clearAll}>{t('f.clear')}</button>}
          <button type="button" className="btn btn--primary grow" onClick={() => setSheet(false)}>{t('f.show', { n: results.length })}</button>
        </div>
      </Modal>
    </>
  )
}
