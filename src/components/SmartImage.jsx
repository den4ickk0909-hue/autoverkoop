// <img> that asks the CDN for the right size, fades in when loaded and shows a
// designed placeholder when a photo is missing or can't be loaded.
import { useEffect, useState } from 'react'
import { imgUrl, imgSrcSet } from '../lib/img.js'
import { Icon, kindIcon } from './Icon.jsx'

export function SmartImage({ src, alt = '', width = 800, sizes, kind, className = '', eager = false, label }) {
  const [state, setState] = useState(src ? 'loading' : 'error')

  useEffect(() => {
    setState(src ? 'loading' : 'error')
  }, [src])

  if (state === 'error') {
    return (
      <div className={`ph ${className}`.trim()} role="img" aria-label={alt}>
        <Icon name={kindIcon(kind)} size={34} strokeWidth={1.4} />
        {label ? <span className="ph__label">{label}</span> : null}
      </div>
    )
  }

  return (
    <img
      className={`smartimg ${state === 'loaded' ? 'is-loaded' : ''} ${className}`.trim()}
      src={imgUrl(src, width)}
      srcSet={imgSrcSet(src)}
      sizes={sizes}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable="false"
      onLoad={() => setState('loaded')}
      onError={() => setState('error')}
    />
  )
}
