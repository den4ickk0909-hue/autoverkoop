// Tiny hash router: #/path?key=value
// Hash routing needs no server rewrites, so the site works on any static host.
import { useSyncExternalStore } from 'react'

function parse() {
  const raw = (typeof window !== 'undefined' ? window.location.hash : '').replace(/^#/, '') || '/'
  const [pathPart, queryPart = ''] = raw.split('?')
  const parts = pathPart.split('/').filter(Boolean).map((p) => {
    try { return decodeURIComponent(p) } catch { return p }
  })
  const query = {}
  new URLSearchParams(queryPart).forEach((v, k) => { query[k] = v })
  return { path: '/' + parts.join('/'), parts, query, raw }
}

let current = parse()
const listeners = new Set()

function emit() {
  const next = parse()
  if (next.raw === current.raw) return
  current = next
  listeners.forEach((l) => l())
}

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', emit)
}

function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function useRoute() {
  return useSyncExternalStore(subscribe, () => current, () => current)
}

export function getRoute() {
  return current
}

export function toQuery(params) {
  const q = new URLSearchParams()
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)) return
    q.set(k, Array.isArray(v) ? v.join(',') : String(v))
  })
  const s = q.toString()
  return s ? '?' + s : ''
}

export function href(path, params) {
  return '#' + path + toQuery(params)
}

export function navigate(path, { replace = false, params } = {}) {
  const url = '#' + path + toQuery(params)
  if (replace) {
    window.history.replaceState(window.history.state, '', url)
    emit()
  } else if (window.location.hash !== url) {
    window.location.hash = url.slice(1)
  }
}
