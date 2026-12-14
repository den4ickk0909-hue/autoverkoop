// Product photo gallery: swipe/scroll-snap slides, thumbnails and a
// full-screen viewer with click-to-zoom and pan.
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useI18n } from '../lib/i18n.jsx'
import { Icon } from './Icon.jsx'
import { SmartImage } from './SmartImage.jsx'
import { useScrollLock } from './Modal.jsx'

function useSnapIndex(trackRef, count) {
  const [index, setIndex] = useState(0)
  const onScroll = () => {
    const el = trackRef.current
    if (!el) return
    const i = Math.min(count - 1, Math.max(0, Math.round(el.scrollLeft / Math.max(1, el.clientWidth))))
    setIndex(i)
  }
  const go = (i, smooth = true) => {
    const el = trackRef.current
    if (!el) return
    const n = (i + count) % count
    el.scrollTo({ left: n * el.clientWidth, behavior: smooth ? 'smooth' : 'auto' })
    setIndex(n)
  }
  return { index, onScroll, go }
}

export function Gallery({ images, title, kind }) {
  const { t } = useI18n()
  const list = images?.length ? images : [null]
  const track = useRef(null)
  const thumbs = useRef(null)
  const { index, onScroll, go } = useSnapIndex(track, list.length)
  const [viewer, setViewer] = useState(null)

  useEffect(() => {
    const el = thumbs.current?.children[index]
    if (el && thumbs.current) {
      const box = thumbs.current
      const left = el.offsetLeft - box.clientWidth / 2 + el.clientWidth / 2
      box.scrollTo({ left, behavior: 'smooth' })
    }
  }, [index])

  const onKey = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1) }
  }

  return (
    <div className="gallery">
      <div className="gallery__main">
        <div
          className="gallery__track"
          ref={track}
          onScroll={onScroll}
          onKeyDown={onKey}
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label={title}
        >
          {list.map((src, n) => (
            <button
              key={n}
              type="button"
              className="gallery__slide"
              onClick={() => setViewer(n)}
              aria-label={`${t('p.enlarge')} · ${t('p.photo', { i: n + 1, n: list.length })}`}
              tabIndex={-1}
            >
              <SmartImage
                src={src}
                alt={n === 0 ? title : `${title} (${n + 1})`}
                width={1600}
                sizes="(max-width: 980px) 100vw, 62vw"
                kind={kind}
                eager={n === 0}
              />
            </button>
          ))}
        </div>

        {list.length > 1 && (
          <>
            <button type="button" className="gallery__nav gallery__nav--l" onClick={() => go(index - 1)} aria-label={t('p.prev')}>
              <Icon name="chevronLeft" />
            </button>
            <button type="button" className="gallery__nav gallery__nav--r" onClick={() => go(index + 1)} aria-label={t('p.next')}>
              <Icon name="chevronRight" />
            </button>
          </>
        )}
        <span className="gallery__count">{index + 1} / {list.length}</span>
        <button type="button" className="gallery__zoom" onClick={() => setViewer(index)}>
          <Icon name="zoomIn" size={16} /> <span>{t('p.enlarge')}</span>
        </button>
      </div>

      {list.length > 1 && (
        <div className="gallery__thumbs" ref={thumbs}>
          {list.map((src, n) => (
            <button
              key={n}
              type="button"
              className={n === index ? 'is-on' : ''}
              onClick={() => go(n)}
              aria-label={t('p.photo', { i: n + 1, n: list.length })}
              aria-current={n === index ? 'true' : undefined}
            >
              <SmartImage src={src} alt="" width={240} kind={kind} />
            </button>
          ))}
        </div>
      )}

      {viewer !== null && (
        <Lightbox
          images={list}
          start={viewer}
          title={title}
          kind={kind}
          onClose={(last) => {
            setViewer(null)
            go(last, false)
          }}
        />
      )}
    </div>
  )
}

function Lightbox({ images, start, title, kind, onClose }) {
  const { t } = useI18n()
  const track = useRef(null)
  const { index, onScroll, go } = useSnapIndex(track, images.length)
  const [zoom, setZoom] = useState(false)
  const [origin, setOrigin] = useState('50% 50%')
  const closeBtn = useRef(null)
  useScrollLock(true)

  useEffect(() => {
    const el = track.current
    if (el) el.scrollLeft = start * el.clientWidth
    go(start, false)
    closeBtn.current?.focus()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose(index)
      if (e.key === 'ArrowRight') { setZoom(false); go(index + 1) }
      if (e.key === 'ArrowLeft') { setZoom(false); go(index - 1) }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [index, go, onClose])

  const point = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const x = Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100))
    const y = Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100))
    return `${x}% ${y}%`
  }

  return createPortal(
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={title}>
      <div className="lightbox__bar">
        <span className="lightbox__count">{index + 1} / {images.length}</span>
        <span className="lightbox__title">{title}</span>
        <button ref={closeBtn} type="button" className="iconbtn" onClick={() => onClose(index)} aria-label={t('c.close')}>
          <Icon name="close" />
        </button>
      </div>
      <div className={`lightbox__track ${zoom ? 'is-zoomed' : ''}`} ref={track} onScroll={onScroll}>
        {images.map((src, n) => (
          <div className="lightbox__slide" key={n}>
            <div
              className="lightbox__frame"
              title={t('p.zoom')}
              onClick={(e) => {
                setOrigin(point(e))
                setZoom((z) => !z)
              }}
              onPointerMove={(e) => {
                if (zoom && n === index) setOrigin(point(e))
              }}
              style={n === index ? { transformOrigin: origin, transform: zoom ? 'scale(2.2)' : 'none' } : undefined}
            >
              <SmartImage src={src} alt={`${title} (${n + 1})`} width={2200} sizes="100vw" kind={kind} eager={Math.abs(n - start) < 2} />
            </div>
          </div>
        ))}
      </div>
      {images.length > 1 && (
        <>
          <button type="button" className="lightbox__nav lightbox__nav--l" onClick={() => { setZoom(false); go(index - 1) }} aria-label={t('p.prev')}>
            <Icon name="chevronLeft" size={26} />
          </button>
          <button type="button" className="lightbox__nav lightbox__nav--r" onClick={() => { setZoom(false); go(index + 1) }} aria-label={t('p.next')}>
            <Icon name="chevronRight" size={26} />
          </button>
        </>
      )}
      <p className="lightbox__hint"><Icon name="zoomIn" size={16} /> {t('p.zoom')}</p>
    </div>,
    document.body,
  )
}
