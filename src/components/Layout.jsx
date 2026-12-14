// Header, mobile tab bar and footer.
import { useEffect, useState } from 'react'
import { useApp } from '../state/AppContext.jsx'
import { useI18n, LANGS, LANG_LABEL } from '../lib/i18n.jsx'
import { useRoute } from '../lib/router.js'
import { config } from '../lib/config.js'
import { Icon } from './Icon.jsx'
import { Logo } from './Logo.jsx'
import { SearchBox } from './SearchBox.jsx'
import { Modal } from './Modal.jsx'

export function LangSwitch({ className = '' }) {
  const { lang, setLang, t } = useI18n()
  return (
    <div className={`lang ${className}`.trim()} role="group" aria-label={t('nav.language')}>
      {LANGS.map((l) => (
        <button key={l} type="button" className={l === lang ? 'on' : ''} aria-pressed={l === lang} onClick={() => setLang(l)}>
          {LANG_LABEL[l] || l.toUpperCase()}
        </button>
      ))}
    </div>
  )
}

function Avatar({ session }) {
  const name = session?.profile?.name || session?.user?.email || '?'
  return <span className="avatar">{name.trim().charAt(0).toUpperCase()}</span>
}

export function Header() {
  const { categories, favorites, compare, session, isAdmin } = useApp()
  const { t, tr } = useI18n()
  const route = useRoute()
  const [solid, setSolid] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 10)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setSearchOpen(false), [route.path])

  const activeSlug = route.parts[0] === 'catalog' ? route.parts[1] : null
  const onHome = route.path === '/'

  return (
    <header className={`hdr ${solid || !onHome ? 'hdr--solid' : ''}`}>
      <div className="wrap hdr__in">
        <a href="#/" className="hdr__logo" aria-label="AutoVerkoop — home">
          <Logo />
        </a>

        <nav className="hdr__nav" aria-label={t('nav.catalog')}>
          <a href="#/catalog" className={route.parts[0] === 'catalog' && !activeSlug ? 'on' : ''}>{t('nav.catalog')}</a>
          {categories.slice(0, 4).map((c) => (
            <a key={c.id} href={`#/catalog/${encodeURIComponent(c.slug)}`} className={`hdr__dept ${activeSlug === c.slug ? 'on' : ''}`}>
              {tr(c.name)}
            </a>
          ))}
        </nav>

        <div className="hdr__search">
          <SearchBox variant="header" />
        </div>

        <div className="hdr__actions">
          <button type="button" className="iconbtn hdr__searchbtn" onClick={() => setSearchOpen(true)} aria-label={t('search.short')}>
            <Icon name="search" />
          </button>
          <LangSwitch />
          {isAdmin && (
            <a href="#/admin" className="pill pill--admin hide-sm">
              <Icon name="sliders" size={16} /> {t('nav.admin')}
            </a>
          )}
          <a href="#/compare" className="iconbtn hide-sm" aria-label={t('nav.compare')}>
            <Icon name="compare" />
            {compare.length > 0 && <span className="count">{compare.length}</span>}
          </a>
          <a href="#/favorites" className="iconbtn hide-sm" aria-label={t('nav.favorites')}>
            <Icon name="heart" />
            {favorites.size > 0 && <span className="count">{favorites.size}</span>}
          </a>
          <a href="#/account" className="iconbtn hide-sm" aria-label={t('nav.account')}>
            {session ? <Avatar session={session} /> : <Icon name="user" />}
          </a>
        </div>
      </div>

      <Modal open={searchOpen} onClose={() => setSearchOpen(false)} variant="top" size="lg" title={t('search.short')}>
        <div className="modal__body">
          <SearchBox variant="overlay" autoFocus onDone={() => setSearchOpen(false)} />
        </div>
      </Modal>
    </header>
  )
}

export function MobileNav() {
  const { favorites, compare, session } = useApp()
  const { t } = useI18n()
  const route = useRoute()
  const first = route.parts[0] || ''
  const items = [
    { to: '#/', key: '', icon: 'home', label: t('nav.home') },
    { to: '#/catalog', key: 'catalog', icon: 'grid', label: t('nav.catalog') },
    { to: '#/favorites', key: 'favorites', icon: 'heart', label: t('nav.favorites'), count: favorites.size },
    { to: '#/compare', key: 'compare', icon: 'compare', label: t('nav.compare'), count: compare.length },
    { to: '#/account', key: 'account', icon: 'user', label: session ? (session.profile?.name || t('nav.account')) : t('nav.account') },
  ]
  return (
    <nav className="tabbar" aria-label={t('nav.menu')}>
      {items.map((it) => (
        <a key={it.key} href={it.to} className={first === it.key || (it.key === 'catalog' && first === 'item') ? 'on' : ''}>
          <span className="tabbar__icon">
            <Icon name={it.icon} size={22} />
            {it.count > 0 && <span className="count">{it.count}</span>}
          </span>
          <span className="tabbar__label">{it.label}</span>
        </a>
      ))}
    </nav>
  )
}

export function Footer() {
  const { categories, mode, cloudError, isAdmin } = useApp()
  const { t, tr } = useI18n()
  const c = config.company
  const year = new Date().getFullYear()
  const tel = (c.phone || '').replace(/[^\d+]/g, '')
  return (
    <footer className="foot">
      <div className="wrap foot__grid">
        <div className="foot__brand">
          <Logo />
          <p className="muted">{t('foot.about')}</p>
          <span className={`mode mode--${mode}`}>
            <span className="mode__dot" /> {mode === 'cloud' ? t('foot.cloud') : t('foot.demo')}
          </span>
          {cloudError && (
            <p className="foot__warn" title={String(cloudError)}>
              {cloudError === 'secret-key' ? t('foot.secretKey') : t('foot.cloudError')}
            </p>
          )}
        </div>
        <div>
          <h3 className="foot__h">{t('foot.browse')}</h3>
          <ul className="foot__list">
            {categories.map((cat) => (
              <li key={cat.id}><a href={`#/catalog/${encodeURIComponent(cat.slug)}`}>{tr(cat.name)}</a></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="foot__h">{t('foot.service')}</h3>
          <ul className="foot__list">
            <li><a href="#/compare">{t('nav.compare')}</a></li>
            <li><a href="#/favorites">{t('nav.favorites')}</a></li>
            <li><a href="#/account">{t('nav.account')}</a></li>
            <li><a href="#/admin">{isAdmin ? t('acc.toAdmin') : t('nav.admin')}</a></li>
          </ul>
        </div>
        <div>
          <h3 className="foot__h">{t('foot.contact')}</h3>
          <ul className="foot__list foot__contact">
            {c.address && <li><Icon name="mapPin" size={16} /> <span>{c.address}</span></li>}
            {c.phone && <li><Icon name="phone" size={16} /> <a href={`tel:${tel}`}>{c.phone}</a></li>}
            {c.email && <li><Icon name="mail" size={16} /> <a href={`mailto:${c.email}`}>{c.email}</a></li>}
            {c.hours && <li><Icon name="clock" size={16} /> <span>{c.hours}</span></li>}
          </ul>
        </div>
      </div>
      <div className="wrap foot__bottom">
        <span>© {year} {c.name || 'AutoVerkoop'}. {t('foot.rights')}</span>
        <span className="muted">{t('foot.photos')}</span>
        <LangSwitch />
      </div>
    </footer>
  )
}
