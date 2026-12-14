const locales = { nl: 'nl-NL', uk: 'uk-UA', en: 'en-IE' }
const cache = new Map()

function nf(lang, opts) {
  const key = lang + JSON.stringify(opts)
  if (!cache.has(key)) cache.set(key, new Intl.NumberFormat(locales[lang] || 'nl-NL', opts))
  return cache.get(key)
}

export function money(value, lang = 'nl') {
  const n = Number(value)
  if (value === null || value === undefined || value === '' || Number.isNaN(n)) return '—'
  const cents = Math.round(n * 100) % 100 !== 0
  return nf(lang, {
    style: 'currency',
    currency: 'EUR',
    currencyDisplay: 'narrowSymbol', // € everywhere (the Ukrainian locale would print "EUR")
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  }).format(n)
}

export function num(value, lang = 'nl') {
  const n = Number(value)
  if (value === null || value === undefined || value === '' || Number.isNaN(n)) return '—'
  return nf(lang, { maximumFractionDigits: 0 }).format(n)
}

export function km(value, lang = 'nl') {
  return `${num(value, lang)} ${lang === 'uk' ? 'км' : 'km'}`
}

export function dateTime(iso, lang = 'nl') {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleString(locales[lang] || 'nl-NL', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}

export function dateOnly(value, lang = 'nl') {
  if (!value) return ''
  // "YYYY-MM-DD" is a calendar date: build it locally, never through UTC.
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  const d = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(value)
  if (Number.isNaN(d.getTime())) return String(value)
  return d.toLocaleDateString(locales[lang] || 'nl-NL', { day: 'numeric', month: 'long', year: 'numeric' })
}

export function monthYear(value, lang = 'nl') {
  const m = /^(\d{4})-(\d{2})/.exec(value || '')
  if (!m) return value || ''
  return new Date(+m[1], +m[2] - 1, 1).toLocaleDateString(locales[lang] || 'nl-NL', { month: 'long', year: 'numeric' })
}

export function todayISO() {
  const d = new Date()
  const p = (x) => String(x).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export function slugify(text) {
  return String(text || '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' en ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
}
