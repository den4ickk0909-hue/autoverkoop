// Which characteristics each kind of department has.
// A department ("afdeling") is created in the admin and gets one of these kinds.
import { num, km, monthYear } from './format.js'

export const KINDS = ['car', 'part', 'service', 'other']

export const KIND_LABEL = {
  car: { nl: 'Auto’s (merk, bouwjaar, km, brandstof…)', en: 'Cars (make, year, mileage, fuel…)' },
  part: { nl: 'Onderdelen (artikelnr., staat, past op…)', en: 'Parts (part no., condition, fits…)' },
  service: { nl: 'Diensten (duur, inbegrepen…)', en: 'Services (duration, included…)' },
  other: { nl: 'Overig (alleen prijs en omschrijving)', en: 'Other (price and description only)' },
}

export const DEPT_ICONS = ['car', 'gear', 'wheel', 'wrench', 'battery', 'box', 'shield', 'spark']

export const OPTIONS = {
  fuel: [
    { v: 'petrol', nl: 'Benzine', en: 'Petrol' },
    { v: 'diesel', nl: 'Diesel', en: 'Diesel' },
    { v: 'hybrid', nl: 'Hybride', en: 'Hybrid' },
    { v: 'phev', nl: 'Plug-in hybride', en: 'Plug-in hybrid' },
    { v: 'electric', nl: 'Elektrisch', en: 'Electric' },
    { v: 'lpg', nl: 'LPG', en: 'LPG' },
  ],
  transmission: [
    { v: 'automatic', nl: 'Automaat', en: 'Automatic' },
    { v: 'manual', nl: 'Handgeschakeld', en: 'Manual' },
  ],
  body: [
    { v: 'hatchback', nl: 'Hatchback', en: 'Hatchback' },
    { v: 'sedan', nl: 'Sedan', en: 'Saloon' },
    { v: 'estate', nl: 'Stationwagen', en: 'Estate' },
    { v: 'suv', nl: 'SUV', en: 'SUV' },
    { v: 'coupe', nl: 'Coupé', en: 'Coupé' },
    { v: 'convertible', nl: 'Cabriolet', en: 'Convertible' },
    { v: 'mpv', nl: 'MPV', en: 'MPV' },
    { v: 'van', nl: 'Bedrijfswagen', en: 'Van' },
  ],
  condition: [
    { v: 'new', nl: 'Nieuw', en: 'New' },
    { v: 'used', nl: 'Gebruikt', en: 'Used' },
    { v: 'refurbished', nl: 'Gereviseerd', en: 'Refurbished' },
  ],
}

export const SPECS = {
  car: [
    { key: 'make', type: 'text', label: { nl: 'Merk', en: 'Make' } },
    { key: 'model', type: 'text', label: { nl: 'Model', en: 'Model' } },
    { key: 'year', type: 'number', label: { nl: 'Bouwjaar', en: 'Year' }, min: 1950, max: 2035 },
    { key: 'mileage', type: 'number', label: { nl: 'Kilometerstand', en: 'Mileage' }, unit: 'km', min: 0 },
    { key: 'fuel', type: 'select', options: 'fuel', label: { nl: 'Brandstof', en: 'Fuel' } },
    { key: 'transmission', type: 'select', options: 'transmission', label: { nl: 'Transmissie', en: 'Gearbox' } },
    { key: 'power', type: 'number', label: { nl: 'Vermogen', en: 'Power' }, unit: { nl: 'pk', en: 'hp' }, min: 0 },
    { key: 'body', type: 'select', options: 'body', label: { nl: 'Carrosserie', en: 'Body type' } },
    { key: 'color', type: 'text', label: { nl: 'Kleur', en: 'Colour' } },
    { key: 'doors', type: 'number', label: { nl: 'Deuren', en: 'Doors' }, min: 1, max: 6 },
    { key: 'apk', type: 'month', label: { nl: 'APK geldig tot', en: 'MOT (APK) valid until' } },
    { key: 'nap', type: 'bool', label: { nl: 'NAP-logische kilometerstand', en: 'NAP-verified mileage' } },
  ],
  part: [
    { key: 'sku', type: 'text', label: { nl: 'Artikelnummer', en: 'Part number' } },
    { key: 'condition', type: 'select', options: 'condition', label: { nl: 'Staat', en: 'Condition' } },
    { key: 'brand', type: 'text', label: { nl: 'Merk', en: 'Brand' } },
    {
      key: 'compatibility', type: 'tags', label: { nl: 'Past op', en: 'Fits' },
      hint: { nl: 'Automerken of maten, gescheiden door komma’s', en: 'Car makes or sizes, separated by commas' },
    },
    { key: 'warranty', type: 'number', label: { nl: 'Garantie', en: 'Warranty' }, unit: { nl: 'mnd', en: 'months' }, min: 0 },
    { key: 'stock', type: 'number', label: { nl: 'Op voorraad', en: 'In stock' }, min: 0 },
  ],
  service: [
    { key: 'duration', type: 'number', label: { nl: 'Duur', en: 'Duration' }, unit: 'min', min: 0 },
    { key: 'priceFrom', type: 'bool', label: { nl: 'Prijs is een vanafprijs', en: 'Price is a starting price' } },
    {
      key: 'includes', type: 'tags', localized: true, label: { nl: 'Inbegrepen', en: 'Included' },
      hint: { nl: 'Gescheiden door komma’s', en: 'Separated by commas' },
    },
  ],
  other: [],
}

export function specFields(kind) {
  return SPECS[kind] || []
}

export function optionLabel(group, value, lang) {
  const o = (OPTIONS[group] || []).find((x) => x.v === value)
  return o ? o[lang] || o.nl : value || ''
}

function unitOf(field, lang) {
  if (!field.unit) return ''
  return typeof field.unit === 'string' ? field.unit : field.unit[lang] || field.unit.nl
}

// Human readable value of one characteristic, or '' when empty.
export function formatSpec(field, value, lang) {
  if (field.type === 'tags') value = tagList(value, lang)
  if (value === undefined || value === null || value === '' || (Array.isArray(value) && !value.length)) return ''
  switch (field.type) {
    case 'select':
      return optionLabel(field.options, value, lang)
    case 'number':
      if (field.key === 'mileage') return km(value, lang)
      if (field.key === 'year' || field.key === 'doors') return String(value)
      return `${num(value, lang)}${unitOf(field, lang) ? ' ' + unitOf(field, lang) : ''}`
    case 'bool':
      return value ? (lang === 'nl' ? 'Ja' : 'Yes') : ''
    case 'month':
      return monthYear(value, lang)
    case 'tags':
      return Array.isArray(value) ? value.join(', ') : String(value)
    default:
      return String(value)
  }
}

// Short facts shown as chips on a product card.
export function cardBadges(product, kind, lang) {
  const s = product.specs || {}
  const out = []
  if (kind === 'car') {
    if (s.year) out.push({ icon: 'calendar', text: String(s.year) })
    if (s.mileage !== undefined && s.mileage !== '') out.push({ icon: 'gauge', text: km(s.mileage, lang) })
    if (s.fuel) out.push({ icon: 'fuel', text: optionLabel('fuel', s.fuel, lang) })
    if (s.transmission) out.push({ icon: 'gearbox', text: optionLabel('transmission', s.transmission, lang) })
  } else if (kind === 'part') {
    if (s.condition) out.push({ icon: 'tag', text: optionLabel('condition', s.condition, lang), tone: s.condition === 'new' ? 'ok' : '' })
    if (s.brand) out.push({ icon: 'shield', text: s.brand })
    if (s.sku) out.push({ icon: 'hash', text: s.sku })
  } else if (kind === 'service') {
    if (s.duration) out.push({ icon: 'clock', text: `${s.duration} min` })
    const inc = tagList(s.includes, lang)
    if (inc.length) out.push({ icon: 'check', text: `${inc.length} ${lang === 'nl' ? 'punten inbegrepen' : 'items included'}` })
  }
  return out
}

// Tags may be a plain list or, for translated fields, { nl: [...], en: [...] }.
export function tagList(value, lang) {
  if (!value) return []
  if (Array.isArray(value)) return value
  if (typeof value === 'object') return value[lang]?.length ? value[lang] : value.nl || value.en || []
  return parseTags(value)
}

export function parseTags(text) {
  return String(text || '')
    .split(/[,;\n]/)
    .map((t) => t.trim())
    .filter(Boolean)
    .filter((t, i, a) => a.findIndex((x) => x.toLowerCase() === t.toLowerCase()) === i)
}
