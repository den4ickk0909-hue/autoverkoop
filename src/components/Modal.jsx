import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from './Icon.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { useApp } from '../state/AppContext.jsx'

let openCount = 0

export function useScrollLock(active) {
  useEffect(() => {
    if (!active) return undefined
    openCount += 1
    document.documentElement.classList.add('no-scroll')
    return () => {
      openCount -= 1
      if (openCount <= 0) {
        openCount = 0
        document.documentElement.classList.remove('no-scroll')
      }
    }
  }, [active])
}

// Accessible dialog: closes on Esc and backdrop click, keeps focus inside.
export function Modal({ open, onClose, title, children, size = 'md', variant = 'center', labelledBy, className = '' }) {
  const { t } = useI18n()
  const panel = useRef(null)
  const lastFocus = useRef(null)
  useScrollLock(open)

  // Keep the latest onClose without re-running the effect below: re-running it on every parent
  // render would move focus away from the field the visitor is typing in.
  const onCloseRef = useRef(onClose)
  useEffect(() => { onCloseRef.current = onClose })

  useEffect(() => {
    if (!open) return undefined
    lastFocus.current = document.activeElement
    const el = panel.current
    const focusable = () => el?.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])')
    const timer = setTimeout(() => {
      if (!el || el.contains(document.activeElement)) return
      ;(el.querySelector('[data-autofocus]') || focusable()?.[0] || el).focus()
    }, 30)

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onCloseRef.current?.()
      } else if (e.key === 'Tab' && el) {
        const items = [...focusable()]
        if (!items.length) return
        const firstEl = items[0]
        const lastEl = items[items.length - 1]
        if (e.shiftKey && document.activeElement === firstEl) {
          e.preventDefault()
          lastEl.focus()
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault()
          firstEl.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('keydown', onKey)
      const prev = lastFocus.current
      if (prev?.focus && document.contains(prev)) prev.focus()
    }
  }, [open])

  if (!open) return null
  return createPortal(
    <div className={`modal modal--${variant} ${className}`.trim()} onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div
        ref={panel}
        className={`modal__panel modal__panel--${size}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-label={labelledBy ? undefined : title}
        tabIndex={-1}
      >
        {title !== undefined && (
          <div className="modal__head">
            <h2 id={labelledBy} className="modal__title">{title}</h2>
            <button type="button" className="iconbtn iconbtn--ghost" onClick={onClose} aria-label={t('c.close')}>
              <Icon name="close" />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>,
    document.body,
  )
}

export function ConfirmDialog() {
  const { t } = useI18n()
  const { confirmState, closeConfirm } = useApp()
  const open = !!confirmState
  return (
    <Modal open={open} onClose={() => closeConfirm(false)} title={confirmState?.title || t('c.confirm')} size="sm">
      {open && (
        <div className="modal__body">
          {confirmState.text && <p className="muted">{confirmState.text}</p>}
          <div className="row row--end gap-s mt-m">
            <button type="button" className="btn btn--ghost" onClick={() => closeConfirm(false)}>
              {confirmState.cancelLabel || t('c.cancel')}
            </button>
            <button
              type="button"
              data-autofocus
              className={`btn ${confirmState.danger ? 'btn--danger' : 'btn--primary'}`}
              onClick={() => closeConfirm(true)}
            >
              {confirmState.okLabel || t('c.confirm')}
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}

export function Toasts() {
  const { toasts } = useApp()
  return createPortal(
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((x) => (
        <div key={x.id} className={`toast toast--${x.tone}`}>
          <Icon name={x.tone === 'error' ? 'alert' : x.tone === 'warn' ? 'info' : 'check'} size={18} />
          <span>{x.text}</span>
        </div>
      ))}
    </div>,
    document.body,
  )
}
