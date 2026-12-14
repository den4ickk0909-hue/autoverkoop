// Which characteristics each kind of department has.
// A department ("afdeling") is created in the admin and gets one of these kinds.
import { num, km, monthYear } from './format.js'

export const KINDS = ['car', 'part', 'service', 'other']

export const KIND_LABEL = {
  car: { nl: 'Auto’s (merk, bouwjaar, km, brandstof…)', uk: 'Авто (марка, рік, пробіг, пальне…)' },
  part: { nl: 'Onderdelen (artikelnr., staat, past op…)', uk: 'Запчастини (артикул, стан, сумісність…)' },
  service: { nl: 'Diensten (duur, inbegrepen…)', uk: 'Послуги (тривалість, що входить…)' },
  other: { nl: 'Overig (alleen prijs en omschrijving)', uk: 'Інше (лише ціна й опис)' },
}

export const DEPT_ICONS = ['car', 'gear', 'wheel', 'wrench', 'battery', 'box', 'shield', 'spark']

export const OPTIONS = {
  fuel: [
    { v: 'petrol', nl: 'Benzine', uk: 'Бензин' },
    { v: 'diesel', nl: 'Diesel', uk: 'Дизель' },
    { v: 'hybrid', nl: 'Hybride', uk: 'Гібрид' },
    { v: 'phev', nl: 'Plug-in hybride', uk: 'Плагін-гібрид' },
    { v: 'electric', nl: 'Elektrisch', uk: 'Електро' },
    { v: 'lpg', nl: 'LPG', uk: 'Газ (LPG)' },
  ],
  transmission: [
    { v: 'automatic', nl: 'Automaat', uk: 'Автомат' },
    { v: 'manual', nl: 'Handgeschakeld', uk: 'Механіка' },
  ],
  body: [
    { v: 'hatchback', nl: 'Hatchback', uk: 'Хетчбек' },
    { v: 'sedan', nl: 'Sedan', uk: 'Седан' },
    { v: 'estate', nl: 'Stationwagen', uk: 'Універсал' },
    { v: 'suv', nl: 'SUV', uk: 'Кросовер / SUV' },
    { v: 'coupe', nl: 'Coupé', uk: 'Купе' },
    { v: 'convertible', nl: 'Cabriolet', uk: 'Кабріолет' },
    { v: 'mpv', nl: 'MPV', uk: 'Мінівен' },
    { v: 'van', nl: 'Bedrijfswagen', uk: 'Фургон' },
  ],
  condition: [
    { v: 'new', nl: 'Nieuw', uk: 'Новий' },
    { v: 'used', nl: 'Gebruikt', uk: 'Вживаний' },
    { v: 'refurbished', nl: 'Gereviseerd', uk: 'Відновлений' },
  ],
}

export const SPECS = {
  car: [
    { key: 'make', type: 'text', label: { nl: 'Merk', uk: 'Марка' } },
    { key: 'model', type: 'text', label: { nl: 'Model', uk: 'Модель' } },
    { key: 'year', type: 'number', label: { nl: 'Bouwjaar', uk: 'Рік випуску' }, min: 1950, max: 2035 },
    { key: 'mileage', type: 'number', label: { nl: 'Kilometerstand', uk: 'Пробіг' }, unit: { nl: 'km', uk: 'км' }, min: 0 },
    { key: 'fuel', type: 'select', options: 'fuel', label: { nl: 'Brandstof', uk: 'Пальне' } },
    { key: 'transmission', type: 'select', options: 'transmission', label: { nl: 'Transmissie', uk: 'Коробка передач' } },
    { key: 'power', type: 'number', label: { nl: 'Vermogen', uk: 'Потужність' }, unit: { nl: 'pk', uk: 'к.с.' }, min: 0 },
    { key: 'body', type: 'select', options: 'body', label: { nl: 'Carrosserie', uk: 'Тип кузова' } },
    { key: 'color', type: 'text', label: { nl: 'Kleur', uk: 'Колір' } },
    { key: 'doors', type: 'number', label: { nl: 'Deuren', uk: 'Двері' }, min: 1, max: 6 },
    { key: 'apk', type: 'month', label: { nl: 'APK geldig tot', uk: 'Техогляд APK до' } },
    { key: 'nap', type: 'bool', label: { nl: 'NAP-logische kilometerstand', uk: 'Пробіг перевірено NAP' } },
  ],
  part: [
    { key: 'sku', type: 'text', label: { nl: 'Artikelnummer', uk: 'Артикул' } },
    { key: 'condition', type: 'select', options: 'condition', label: { nl: 'Staat', uk: 'Стан' } },
    { key: 'brand', type: 'text', label: { nl: 'Merk', uk: 'Бренд' } },
    {
      key: 'compatibility', type: 'tags', label: { nl: 'Past op', uk: 'Підходить до' },
      hint: { nl: 'Automerken of maten, gescheiden door komma’s', uk: 'Марки авто або розміри через кому' },
    },
    { key: 'warranty', type: 'number', label: { nl: 'Garantie', uk: 'Гарантія' }, unit: { nl: 'mnd', uk: 'міс.' }, min: 0 },
    { key: 'stock', type: 'number', label: { nl: 'Op voorraad', uk: 'В наявності' }, min: 0 },
  ],
  service: [
    { key: 'duration', type: 'number', label: { nl: 'Duur', uk: 'Тривалість' }, unit: { nl: 'min', uk: 'хв' }, min: 0 },
    { key: 'priceFrom', type: 'bool', label: { nl: 'Prijs is een vanafprijs', uk: 'Ціна «від»' } },
    {
      key: 'includes', type: 'tags', localized: true, label: { nl: 'Inbegrepen', uk: 'Що входить' },
      hint: { nl: 'Gescheiden door komma’s', uk: 'Через кому' },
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
      return value ? (lang === 'nl' ? 'Ja' : 'Так') : ''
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
    if (s.duration) out.push({ icon: 'clock', text: `${s.duration} ${lang === 'nl' ? 'min' : 'хв'}` })
    const inc = tagList(s.includes, lang)
    if (inc.length) out.push({ icon: 'check', text: lang === 'nl' ? `${inc.length} punten inbegrepen` : `Включено: ${inc.length}` })
  }
  return out
}

// Tags may be a plain list or, for translated fields, { nl: [...], uk: [...] }.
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
