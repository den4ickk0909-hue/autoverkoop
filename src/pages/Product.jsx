import { useEffect, useMemo } from 'react'
import { useApp } from '../state/AppContext.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { specFields, formatSpec, tagList, optionLabel } from '../lib/specs.js'
import { config } from '../lib/config.js'
import { Reveal } from '../lib/reveal.jsx'
import { Gallery } from '../components/Gallery.jsx'
import { PriceTag, ProductGrid, discountOf } from '../components/ProductCard.jsx'
import { FinanceCalculator } from '../components/FinanceCalculator.jsx'
import { EmptyState } from '../components/Filters.jsx'
import { typesFor } from '../components/InquiryModal.jsx'
import { Icon } from '../components/Icon.jsx'

const CTA_LABEL = { viewing: 'p.viewing', testdrive: 'p.testdrive', appointment: 'p.appointment', order: 'p.order', question: 'p.ask' }
const CTA_ICON = { viewing: 'calendar', testdrive: 'car', appointment: 'calendar', order: 'box', question: 'chat' }

function KeyFacts({ product, lang, t }) {
  const s = product.specs || {}
  const facts = [
    s.year && { icon: 'calendar', label: t('f.year'), value: s.year },
    (s.mileage || s.mileage === 0) && { icon: 'gauge', label: lang === 'nl' ? 'Kilometerstand' : 'Пробіг', value: formatSpec({ type: 'number', key: 'mileage' }, s.mileage, lang) },
    s.fuel && { icon: 'fuel', label: t('f.fuel'), value: optionLabel('fuel', s.fuel, lang) },
    s.transmission && { icon: 'gearbox', label: t('f.gear'), value: optionLabel('transmission', s.transmission, lang) },
    s.power && { icon: 'bolt', label: lang === 'nl' ? 'Vermogen' : 'Потужність', value: `${s.power} ${lang === 'nl' ? 'pk' : 'к.с.'}` },
    s.body && { icon: 'car', label: lang === 'nl' ? 'Carrosserie' : 'Кузов', value: optionLabel('body', s.body, lang) },
  ].filter(Boolean)
  if (!facts.length) return null
  return (
    <ul className="facts">
      {facts.map((f) => (
        <li key={f.label}>
          <Icon name={f.icon} size={20} />
          <span className="facts__label">{f.label}</span>
          <strong>{f.value}</strong>
        </li>
      ))}
    </ul>
  )
}

export function ProductPage({ id }) {
  const app = useApp()
  const { productById, catById, kindOf, visibleProducts, isAdmin, favorites, toggleFavorite, compare, toggleCompare, openInquiry, toast } = app
  const { t, tr, lang, money } = useI18n()
  const product = productById[id]
  const visible = product && (product.published !== false || isAdmin)
  const title = product ? tr(product.title) : ''

  useEffect(() => {
    if (title) document.title = `${title} · AutoVerkoop`
    return () => { document.title = 'AutoVerkoop' }
  }, [title])

  const similar = useMemo(() => {
    if (!product) return []
    const price = Number(product.price) || 0
    return visibleProducts
      .filter((p) => p.id !== product.id && p.categoryId === product.categoryId)
      .sort((a, b) => Math.abs(a.price - price) - Math.abs(b.price - price))
      .slice(0, 4)
  }, [product, visibleProducts])

  if (!visible) {
    return (
      <div className="wrap page">
        <EmptyState icon="search" title={t('p.notFoundT')} text={t('p.notFound')}>
          <a className="btn btn--primary" href="#/catalog">{t('p.back')}</a>
        </EmptyState>
      </div>
    )
  }

  const kind = kindOf(product)
  const cat = catById[product.categoryId]
  const s = product.specs || {}
  const fields = specFields(kind)
  const rows = fields
    .filter((f) => f.type !== 'tags')
    .map((f) => ({ label: tr(f.label), value: formatSpec(f, s[f.key], lang) }))
    .filter((r) => r.value)
  const fits = tagList(s.compatibility, lang)
  const includes = tagList(s.includes, lang)
  const paragraphs = tr(product.description).split(/\n{2,}/).map((x) => x.trim()).filter(Boolean)
  const types = typesFor(kind)
  const primary = types[0]
  const secondary = types.slice(1)
  const discount = discountOf(product)
  const fav = favorites.has(product.id)
  const cmp = compare.includes(product.id)
  const c = config.company
  const tel = (c.phone || '').replace(/[^\d+]/g, '')
  const wa = (c.whatsapp || '').replace(/\D/g, '')
  const stock = s.stock === '' || s.stock === undefined || s.stock === null ? null : Number(s.stock)
  const subtitle = [s.make && s.model ? `${s.make} ${s.model}` : null, cat ? tr(cat.name) : null].filter(Boolean).join(' · ')

  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title, url })
        return
      }
    } catch { /* fall back to copying */ }
    try {
      await navigator.clipboard.writeText(url)
      toast(t('p.copied'))
    } catch {
      toast(url, 'warn')
    }
  }

  return (
    <div className="product">
      <div className="wrap">
        <nav className="crumbs" aria-label="breadcrumb">
          <a href="#/">{t('nav.home')}</a>
          <Icon name="chevronRight" size={14} />
          <a href="#/catalog">{t('nav.catalog')}</a>
          {cat && <><Icon name="chevronRight" size={14} /><a href={`#/catalog/${encodeURIComponent(cat.slug)}`}>{tr(cat.name)}</a></>}
        </nav>

        {product.published === false && <p className="notice notice--warn"><Icon name="eyeOff" size={18} /> {t('p.hidden')}</p>}

        <div className="product__grid">
          <div className="product__media">
            <Gallery images={product.images} title={title} kind={kind} />
          </div>

          <aside className="product__panel">
            <div className="panel">
              {cat && <span className="card__cat"><Icon name={cat.icon} size={14} /> {tr(cat.name)}</span>}
              <h1 className="product__title">{title}</h1>
              {subtitle && kind === 'car' && <p className="muted">{subtitle}</p>}

              <div className="product__price">
                <PriceTag product={product} kind={kind} size="lg" />
                {discount > 0 && <span className="flag flag--sale">−{discount}%</span>}
              </div>
              {discount > 0 && <p className="save">{t('p.save', { amount: money(product.oldPrice - product.price) })}</p>}
              <p className="small muted">{t('p.vat')}</p>

              <div className="product__badges">
                {kind === 'car' && s.nap && <span className="chip chip--ok"><Icon name="check" size={14} /> {t('p.nap')}</span>}
                {kind === 'part' && stock !== null && (
                  <span className={`chip ${stock > 0 ? 'chip--ok' : 'chip--warn'}`}>
                    <Icon name={stock > 0 ? 'check' : 'clock'} size={14} /> {stock > 0 ? t('p.stock', { n: stock }) : t('p.noStock')}
                  </span>
                )}
                {kind === 'service' && s.duration && <span className="chip"><Icon name="clock" size={14} /> {s.duration} {lang === 'nl' ? 'min' : 'хв'}</span>}
                {kind === 'part' && s.condition && <span className="chip"><Icon name="tag" size={14} /> {optionLabel('condition', s.condition, lang)}</span>}
                {kind === 'part' && s.sku && <span className="chip"><Icon name="hash" size={14} /> {s.sku}</span>}
              </div>

              {kind === 'car' && <KeyFacts product={product} lang={lang} t={t} />}

              <div className="product__ctas">
                <button type="button" className="btn btn--primary btn--lg btn--block" onClick={() => openInquiry({ product, type: primary })}>
                  <Icon name={CTA_ICON[primary]} size={18} /> {t(CTA_LABEL[primary])}
                </button>
                <div className="row gap-s">
                  {secondary.map((ty) => (
                    <button key={ty} type="button" className="btn btn--ghost grow" onClick={() => openInquiry({ product, type: ty })}>
                      <Icon name={CTA_ICON[ty]} size={18} /> {t(CTA_LABEL[ty])}
                    </button>
                  ))}
                </div>
              </div>

              <div className="product__tools">
                <button type="button" className={`tool ${fav ? 'is-on' : ''}`} onClick={() => toggleFavorite(product.id)} aria-pressed={fav}>
                  <Icon name={fav ? 'heartFill' : 'heart'} size={18} /> {fav ? t('p.faved') : t('p.fav')}
                </button>
                <button type="button" className={`tool ${cmp ? 'is-on' : ''}`} onClick={() => toggleCompare(product.id)} aria-pressed={cmp}>
                  <Icon name="compare" size={18} /> {cmp ? t('p.comparing') : t('p.compare')}
                </button>
                <button type="button" className="tool" onClick={share}>
                  <Icon name="share" size={18} /> {t('p.share')}
                </button>
              </div>

              {(tel || wa) && (
                <div className="product__contact">
                  {tel && <a href={`tel:${tel}`}><Icon name="phone" size={16} /> {c.phone}</a>}
                  {wa && <a href={`https://wa.me/${wa}?text=${encodeURIComponent(t('inq.prefill', { title }))}`} target="_blank" rel="noreferrer"><Icon name="chat" size={16} /> {t('p.whatsapp')}</a>}
                </div>
              )}
              {isAdmin && (
                <a className="btn btn--ghost btn--sm mt-s" href={`#/admin/products/${product.id}`}>
                  <Icon name="edit" size={16} /> {t('prod.edit')}
                </a>
              )}
            </div>
          </aside>

          <div className="product__details">
            {paragraphs.length > 0 && (
              <Reveal as="section" className="block">
                <h2 className="h3">{t('p.description')}</h2>
                {paragraphs.map((para, i) => <p key={i}>{para}</p>)}
              </Reveal>
            )}

            {rows.length > 0 && (
              <Reveal as="section" className="block product__specs">
                <h2 className="h3">{t('p.specs')}</h2>
                <dl className="specs">
                  {rows.map((r) => (
                    <div key={r.label}>
                      <dt>{r.label}</dt>
                      <dd>{r.value}</dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
            )}

            {includes.length > 0 && (
              <Reveal as="section" className="block">
                <h2 className="h3">{t('p.included')}</h2>
                <ul className="checks">
                  {includes.map((x) => <li key={x}><Icon name="check" size={18} /> {x}</li>)}
                </ul>
              </Reveal>
            )}

            {fits.length > 0 && (
              <Reveal as="section" className="block">
                <h2 className="h3">{t('p.fits')}</h2>
                <ul className="tags">
                  {fits.map((x) => <li key={x}><a href={`#/catalog?q=${encodeURIComponent(x)}`}>{x}</a></li>)}
                </ul>
              </Reveal>
            )}

            {kind === 'car' && Number(product.price) >= 1000 && (
              <Reveal className="block">
                <FinanceCalculator product={product} title={title} />
              </Reveal>
            )}
          </div>
        </div>

        {similar.length > 0 && (
          <section className="section section--tight">
            <h2 className="h2">{t('p.similar')}</h2>
            <ProductGrid products={similar} />
          </section>
        )}
      </div>

      <div className="stickycta">
        <PriceTag product={product} kind={kind} />
        <button type="button" className="btn btn--primary" onClick={() => openInquiry({ product, type: primary })}>
          {t(CTA_LABEL[primary])}
        </button>
      </div>
    </div>
  )
}
