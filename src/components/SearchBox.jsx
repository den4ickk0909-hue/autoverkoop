// Live search: results appear while typing; Enter opens the full results page.
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useApp } from '../state/AppContext.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { searchProducts } from '../lib/search.js'
import { navigate } from '../lib/router.js'
import { Icon } from './Icon.jsx'
import { SmartImage } from './SmartImage.jsx'

export function SearchBox({ variant = 'header', autoFocus = false, onDone, initial = '' }) {
  const { visibleProducts, catById, kindOf } = useApp()
  const { t, tr, money } = useI18n()
  const [q, setQ] = useState(initial)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const [debounced, setDebounced] = useState(initial)
  const box = useRef(null)
  const input = useRef(null)
  const listId = useId()

  useEffect(() => {
    const id = setTimeout(() => setDebounced(q), 110)
    return () => clearTimeout(id)
  }, [q])

  useEffect(() => {
    if (autoFocus) setTimeout(() => input.current?.focus(), 60)
  }, [autoFocus])

  useEffect(() => {
    const onDown = (e) => {
      if (box.current && !box.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [])

  const results = useMemo(
    () => (debounced.trim() ? searchProducts(visibleProducts, debounced, catById).slice(0, 6) : []),
    [debounced, visibleProducts, catById],
  )

  const go = (path, params) => {
    setOpen(false)
    setActive(-1)
    navigate(path, { params })
    onDone?.()
  }

  const submit = (e) => {
    e?.preventDefault()
    if (active >= 0 && results[active]) return go(`/item/${results[active].id}`)
    go('/catalog', q.trim() ? { q: q.trim() } : undefined)
  }

  const onKeyDown = (e) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) setOpen(true)
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => Math.min(results.length - 1, a + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(-1, a - 1))
    } else if (e.key === 'Escape') {
      setOpen(false)
      setActive(-1)
    }
  }

  const showPanel = open && debounced.trim().length > 0

  return (
    <form ref={box} className={`search search--${variant}`} onSubmit={submit} role="search">
      <Icon name="search" className="search__icon" />
      <input
        ref={input}
        className="search__input"
        type="search"
        value={q}
        placeholder={t('search.placeholder')}
        aria-label={t('search.short')}
        aria-autocomplete="list"
        aria-controls={listId}
        aria-expanded={showPanel}
        role="combobox"
        onChange={(e) => {
          setQ(e.target.value)
          setOpen(true)
          setActive(-1)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
      />
      {variant === 'hero' && <button type="submit" className="btn btn--primary search__btn">{t('home.searchBtn')}</button>}

      {showPanel && (
        <div className="search__panel" id={listId} role="listbox">
          {results.length === 0 && <div className="search__empty">{t('search.none', { q: debounced.trim() })}</div>}
          {results.map((p, i) => (
            <a
              key={p.id}
              href={`#/item/${p.id}`}
              role="option"
              aria-selected={i === active}
              className={`search__item ${i === active ? 'is-active' : ''}`}
              onMouseEnter={() => setActive(i)}
              onClick={(e) => {
                e.preventDefault()
                go(`/item/${p.id}`)
              }}
            >
              <SmartImage src={p.images?.[0]} alt="" width={160} kind={kindOf(p)} className="search__thumb" />
              <span className="search__text">
                <span className="search__title">{tr(p.title)}</span>
                <span className="search__meta">{tr(catById[p.categoryId]?.name)}</span>
              </span>
              <span className="search__price">{money(p.price)}</span>
            </a>
          ))}
          {results.length > 0 && (
            <button type="submit" className="search__all">
              {t('search.all', { q: debounced.trim() })} <Icon name="arrowRight" size={16} />
            </button>
          )}
        </div>
      )}
    </form>
  )
}
