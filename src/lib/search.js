// Search and filters for the catalogue (runs in the browser on the loaded products).
import { tagList } from './specs.js'

export const norm = (s) =>
  String(s || '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

function haystack(p, cat) {
  const s = p.specs || {}
  return {
    title: norm([p.title?.nl, p.title?.uk, p.title?.en, s.make, s.model].join(' ')),
    rest: norm([
      s.sku, s.brand, s.color, (cat?.name?.nl || ''), (cat?.name?.uk || ''), (cat?.name?.en || ''),
      tagList(s.compatibility, 'nl').join(' '),
      tagList(s.includes, 'nl').join(' '), tagList(s.includes, 'uk').join(' '),
      p.description?.nl, p.description?.uk, p.description?.en,
    ].join(' ')),
  }
}

// Every word must match somewhere; matches in the title rank higher.
export function searchProducts(products, query, catById) {
  const words = norm(query).split(/\s+/).filter(Boolean)
  if (!words.length) return products
  const scored = []
  for (const p of products) {
    const h = haystack(p, catById?.[p.categoryId])
    let score = 0
    let ok = true
    for (const w of words) {
      if (h.title.includes(w)) score += h.title.startsWith(w) ? 5 : 3
      else if (h.rest.includes(w)) score += 1
      else { ok = false; break }
    }
    if (ok) scored.push([score + (p.featured ? 0.5 : 0), p])
  }
  return scored.sort((a, b) => b[0] - a[0]).map((x) => x[1])
}

export const CAR_KEYS = ['make', 'ymin', 'ymax', 'km', 'fuel', 'gear']
export const PART_KEYS = ['cond', 'fit']
const toNum = (v) => (v === undefined || v === null || v === '' || Number.isNaN(Number(v)) ? null : Number(v))
const list = (v) => (v ? String(v).split(',').filter(Boolean) : [])

export function applyFilters(products, { category, query, catById, kindOf }) {
  let out = products
  if (category) out = out.filter((p) => p.categoryId === category.id)

  const q = (query.q || '').trim()
  if (q) out = searchProducts(out, q, catById)

  const min = toNum(query.min)
  const max = toNum(query.max)
  if (min !== null) out = out.filter((p) => Number(p.price) >= min)
  if (max !== null) out = out.filter((p) => Number(p.price) <= max)

  if (CAR_KEYS.some((k) => query[k])) {
    const ymin = toNum(query.ymin)
    const ymax = toNum(query.ymax)
    const km = toNum(query.km)
    const fuels = list(query.fuel)
    out = out.filter((p) => {
      if (kindOf(p) !== 'car') return false
      const s = p.specs || {}
      if (query.make && norm(s.make) !== norm(query.make)) return false
      if (ymin !== null && !(Number(s.year) >= ymin)) return false
      if (ymax !== null && !(Number(s.year) <= ymax)) return false
      if (km !== null && !(Number(s.mileage) <= km)) return false
      if (fuels.length && !fuels.includes(s.fuel)) return false
      if (query.gear && s.transmission !== query.gear) return false
      return true
    })
  }

  if (PART_KEYS.some((k) => query[k])) {
    const conds = list(query.cond)
    out = out.filter((p) => {
      if (kindOf(p) !== 'part') return false
      const s = p.specs || {}
      if (conds.length && !conds.includes(s.condition)) return false
      if (query.fit && !tagList(s.compatibility, 'nl').some((x) => norm(x) === norm(query.fit))) return false
      return true
    })
  }

  return sortProducts(out, query.sort || (q ? 'relevance' : 'newest'))
}

export function sortProducts(items, sort) {
  const arr = [...items]
  const num = (v, fallback) => (v === undefined || v === null || v === '' ? fallback : Number(v))
  switch (sort) {
    case 'priceAsc': return arr.sort((a, b) => a.price - b.price)
    case 'priceDesc': return arr.sort((a, b) => b.price - a.price)
    case 'yearDesc': return arr.sort((a, b) => num(b.specs?.year, -1) - num(a.specs?.year, -1))
    case 'kmAsc': return arr.sort((a, b) => num(a.specs?.mileage, Infinity) - num(b.specs?.mileage, Infinity))
    case 'relevance': return arr
    default: return arr.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
  }
}

export function activeFilterCount(query) {
  return ['q', 'min', 'max', ...CAR_KEYS, ...PART_KEYS].filter((k) => query[k]).length
}
