import { useRef, useState } from 'react'
import { useApp } from '../state/AppContext.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { cardBadges } from '../lib/specs.js'
import { Reveal } from '../lib/reveal.jsx'
import { Icon } from './Icon.jsx'
import { SmartImage } from './SmartImage.jsx'

export function PriceTag({ product, kind, size = 'md' }) {
  const { t, money } = useI18n()
  const from = kind === 'service' && product.specs?.priceFrom
  if (!Number(product.price)) return <span className={`price price--${size} price--req`}>{t('p.onRequest')}</span>
  return (
    <span className={`price price--${size}`}>
      {from && <small className="price__from">{t('p.from')}</small>}
      <span className="price__now">{money(product.price)}</span>
      {Number(product.oldPrice) > Number(product.price) && <s className="price__old">{money(product.oldPrice)}</s>}
    </span>
  )
}

export function discountOf(product) {
  const o = Number(product.oldPrice)
  const p = Number(product.price)
  return o > p && p > 0 ? Math.round((1 - p / o) * 100) : 0
}

export function Chips({ items }) {
  if (!items.length) return null
  return (
    <ul className="chips">
      {items.map((b) => (
        <li key={b.icon + b.text} className={`chip ${b.tone ? 'chip--' + b.tone : ''}`}>
          <Icon name={b.icon} size={14} />
          {b.text}
        </li>
      ))}
    </ul>
  )
}

export function ProductCard({ product, index = 0 }) {
  const { kindOf, catById, favorites, toggleFavorite, compare, toggleCompare } = useApp()
  const { t, tr, lang } = useI18n()
  const kind = kindOf(product)
  const cat = catById[product.categoryId]
  const title = tr(product.title)
  const href = `#/item/${product.id}`
  const images = product.images?.length ? product.images : [null]
  const [slide, setSlide] = useState(0)
  const track = useRef(null)
  const fav = favorites.has(product.id)
  const cmp = compare.includes(product.id)
  const discount = discountOf(product)

  const onScroll = () => {
    const el = track.current
    if (!el) return
    const i = Math.round(el.scrollLeft / Math.max(1, el.clientWidth))
    if (i !== slide) setSlide(i)
  }

  const goTo = (i) => {
    const el = track.current
    if (!el) return
    const n = (i + images.length) % images.length
    el.scrollTo({ left: n * el.clientWidth, behavior: 'smooth' })
  }

  return (
    <Reveal as="article" delay={index % 4} className="card">
      <div className="card__media">
        <div className="card__track" ref={track} onScroll={onScroll}>
          {images.map((src, i) => (
            <a
              key={i}
              href={href}
              className="card__slide"
              tabIndex={i === 0 ? 0 : -1}
              aria-hidden={i > 0 ? true : undefined}
              aria-label={i === 0 ? title : undefined}
            >
              <SmartImage
                src={src}
                alt={i === 0 ? title : ''}
                width={720}
                sizes="(max-width: 640px) 92vw, (max-width: 1100px) 46vw, 380px"
                kind={kind}
              />
            </a>
          ))}
        </div>

        {images.length > 1 && (
          <>
            <button type="button" className="card__arrow card__arrow--l" onClick={() => goTo(slide - 1)} aria-label={t('p.prev')} tabIndex={-1}>
              <Icon name="chevronLeft" size={18} />
            </button>
            <button type="button" className="card__arrow card__arrow--r" onClick={() => goTo(slide + 1)} aria-label={t('p.next')} tabIndex={-1}>
              <Icon name="chevronRight" size={18} />
            </button>
            <div className="dots" aria-hidden="true">
              {images.map((_, i) => <span key={i} className={i === slide ? 'on' : ''} />)}
            </div>
          </>
        )}

        <div className="card__flags">
          {discount > 0 && <span className="flag flag--sale">−{discount}%</span>}
          {product.featured && <span className="flag"><Icon name="star" size={12} /> {t('prod.featured')}</span>}
          {product.published === false && <span className="flag flag--muted"><Icon name="eyeOff" size={12} /> {t('prod.hidden')}</span>}
        </div>

        <div className="card__actions">
          <button
            type="button"
            className={`fab ${fav ? 'is-on' : ''}`}
            onClick={() => toggleFavorite(product.id)}
            aria-pressed={fav}
            aria-label={`${fav ? t('p.faved') : t('p.fav')}: ${title}`}
          >
            <Icon name={fav ? 'heartFill' : 'heart'} size={18} />
          </button>
          <button
            type="button"
            className={`fab ${cmp ? 'is-on' : ''}`}
            onClick={() => toggleCompare(product.id)}
            aria-pressed={cmp}
            aria-label={`${t('p.compare')}: ${title}`}
          >
            <Icon name="compare" size={18} />
          </button>
        </div>
      </div>

      <div className="card__body">
        {cat && (
          <span className="card__cat">
            <Icon name={cat.icon} size={14} /> {tr(cat.name)}
          </span>
        )}
        <h3 className="card__title"><a href={href}>{title}</a></h3>
        <Chips items={cardBadges(product, kind, lang)} />
        <div className="card__foot">
          <PriceTag product={product} kind={kind} />
          <span className="card__go" aria-hidden="true"><Icon name="arrowRight" size={18} /></span>
        </div>
      </div>
    </Reveal>
  )
}

export function ProductGrid({ products, empty }) {
  if (!products.length) return empty || null
  return (
    <div className="grid">
      {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
    </div>
  )
}
