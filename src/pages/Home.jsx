import { useMemo } from 'react'
import { useApp } from '../state/AppContext.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { Reveal } from '../lib/reveal.jsx'
import { HERO_IMAGE } from '../data/seed.js'
import { SearchBox } from '../components/SearchBox.jsx'
import { SmartImage } from '../components/SmartImage.jsx'
import { ProductGrid } from '../components/ProductCard.jsx'
import { Icon } from '../components/Icon.jsx'
import { EmptyState } from '../components/Filters.jsx'

function SectionHead({ title, sub, link, linkLabel }) {
  return (
    <Reveal className="shead">
      <div>
        <h2 className="h2">{title}</h2>
        {sub && <p className="muted">{sub}</p>}
      </div>
      {link && (
        <a className="link-arrow" href={link}>
          {linkLabel} <Icon name="arrowRight" size={18} />
        </a>
      )}
    </Reveal>
  )
}

export function HomePage() {
  const { visibleProducts, categories, kindOf, openInquiry } = useApp()
  const { t, tr } = useI18n()

  const counts = useMemo(() => {
    const c = {}
    visibleProducts.forEach((p) => { c[p.categoryId] = (c[p.categoryId] || 0) + 1 })
    return c
  }, [visibleProducts])

  const coverOf = (catId) => visibleProducts.find((p) => p.categoryId === catId && p.images?.length)?.images[0]
  // Full rows only: 4 or 8 cards (fewer only when there aren't 4 items at all).
  const featured = useMemo(() => {
    const f = visibleProducts.filter((p) => p.featured)
    const list = (f.length >= 4 ? f : [...f, ...visibleProducts.filter((p) => !p.featured)]).slice(0, 8)
    return list.length >= 4 ? list.slice(0, Math.floor(list.length / 4) * 4) : list
  }, [visibleProducts])
  const parts = useMemo(() => visibleProducts.filter((p) => kindOf(p) === 'part').slice(0, 4), [visibleProducts, kindOf])
  const services = useMemo(() => visibleProducts.filter((p) => kindOf(p) === 'service').slice(0, 4), [visibleProducts, kindOf])
  const partsLink = categories.find((c) => c.kind === 'part')
  const serviceLink = categories.find((c) => c.kind === 'service')

  const why = [
    { icon: 'calc', title: t('home.why1t'), text: t('home.why1') },
    { icon: 'compare', title: t('home.why2t'), text: t('home.why2') },
    { icon: 'heart', title: t('home.why3t'), text: t('home.why3') },
    { icon: 'calendar', title: t('home.why4t'), text: t('home.why4') },
  ]

  return (
    <>
      <section className="hero">
        <div className="hero__bg" aria-hidden="true">
          <SmartImage src={HERO_IMAGE} width={2200} sizes="100vw" eager alt="" className="hero__img" kind="car" />
          <div className="hero__shade" />
        </div>
        <div className="wrap hero__in">
          <div className="hero__copy">
            <p className="kicker hero__anim" style={{ '--i': 0 }}>{t('home.kicker')}</p>
            <h1 className="hero__title hero__anim" style={{ '--i': 1 }}>{t('home.title')}</h1>
            <p className="hero__sub hero__anim" style={{ '--i': 2 }}>{t('home.sub')}</p>
            <div className="hero__search hero__anim" style={{ '--i': 3 }}>
              <SearchBox variant="hero" />
            </div>
            <ul className="hero__stats hero__anim" style={{ '--i': 4 }}>
              {categories.slice(0, 4).map((c) => (
                <li key={c.id}>
                  <a href={`#/catalog/${encodeURIComponent(c.slug)}`}>
                    <strong>{counts[c.id] || 0}</strong>
                    <span>{tr(c.name)}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {categories.length === 0 && (
        <section className="section">
          <div className="wrap">
            <EmptyState icon="box" title={t('home.emptyT')} text={t('home.empty')}>
              <a className="btn btn--primary" href="#/admin">{t('nav.admin')}</a>
            </EmptyState>
          </div>
        </section>
      )}

      <section className="section" hidden={categories.length === 0}>
        <div className="wrap">
          <SectionHead title={t('home.depts')} sub={t('home.deptsSub')} link="#/catalog" linkLabel={t('c.viewAll')} />
          <div className="depts">
            {categories.map((c, i) => (
              <Reveal as="a" key={c.id} delay={i} href={`#/catalog/${encodeURIComponent(c.slug)}`} className="dept">
                <SmartImage src={coverOf(c.id)} alt="" width={700} kind={c.kind} className="dept__img" />
                <span className="dept__shade" />
                <span className="dept__icon"><Icon name={c.icon} size={22} /></span>
                <span className="dept__text">
                  <strong>{tr(c.name)}</strong>
                  <span>{t('home.items', { n: counts[c.id] || 0 })}</span>
                </span>
                <span className="dept__go"><Icon name="arrowRight" size={18} /></span>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="section">
          <div className="wrap">
            <SectionHead title={t('home.featured')} sub={t('home.featuredSub')} link="#/catalog" linkLabel={t('c.viewAll')} />
            <ProductGrid products={featured} />
          </div>
        </section>
      )}

      <section className="section section--band">
        <div className="wrap">
          <Reveal as="h2" className="h2 center">{t('home.why')}</Reveal>
          <div className="why">
            {why.map((w, i) => (
              <Reveal key={w.icon} delay={i} className="why__item">
                <span className="why__icon"><Icon name={w.icon} size={24} /></span>
                <h3 className="h4">{w.title}</h3>
                <p className="muted">{w.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {parts.length > 0 && (
        <section className="section">
          <div className="wrap">
            <SectionHead
              title={t('home.parts')}
              link={partsLink ? `#/catalog/${encodeURIComponent(partsLink.slug)}` : '#/catalog'}
              linkLabel={t('c.viewAll')}
            />
            <ProductGrid products={parts} />
          </div>
        </section>
      )}

      {services.length > 0 && (
        <section className="section">
          <div className="wrap">
            <SectionHead
              title={t('home.services')}
              link={serviceLink ? `#/catalog/${encodeURIComponent(serviceLink.slug)}` : '#/catalog'}
              linkLabel={t('c.viewAll')}
            />
            <ProductGrid products={services} />
          </div>
        </section>
      )}

      <section className="section">
        <div className="wrap">
          <Reveal className="cta">
            <div>
              <h2 className="h2">{t('home.ctaTitle')}</h2>
              <p>{t('home.ctaText')}</p>
            </div>
            <button type="button" className="btn btn--accent btn--lg" onClick={() => openInquiry({ type: 'question' })}>
              <Icon name="chat" size={18} /> {t('home.ctaBtn')}
            </button>
          </Reveal>
        </div>
      </section>
    </>
  )
}
