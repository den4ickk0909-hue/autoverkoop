// Scroll animations: elements fade/slide in the first time they enter the screen.
import { useEffect, useRef } from 'react'

let observer = null

function getObserver() {
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in')
            observer.unobserve(entry.target)
          }
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.06 },
    )
  }
  return observer
}

const reduceMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function useReveal(ref) {
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    if (!('IntersectionObserver' in window) || reduceMotion()) {
      el.classList.add('in')
      return undefined
    }
    const io = getObserver()
    io.observe(el)
    return () => io.unobserve(el)
  }, [ref])
}

export function Reveal({ as: Tag = 'div', delay = 0, className = '', style, children, ...rest }) {
  const ref = useRef(null)
  useReveal(ref)
  return (
    <Tag
      ref={ref}
      className={`reveal ${className}`.trim()}
      style={{ '--d': `${Math.min(delay, 8) * 70}ms`, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  )
}
