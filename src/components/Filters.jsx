// Catalogue filters. Car and part filters appear when the department has such items.
import { useEffect, useMemo, useState } from 'react'
import { useI18n } from '../lib/i18n.jsx'
import { OPTIONS, tagList } from '../lib/specs.js'
import { Icon } from './Icon.jsx'

const KM_STEPS = [10000, 25000, 50000, 75000, 100000, 150000, 200000]

function useDebounced(value, delay = 350) {
  const [v, setV] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setV(value), delay)
    return () => clearTimeout(id)
  }, [value, delay])
  return v
}

// Text/number inputs keep their own state and write to the URL after a short pause.
function DebouncedInput({ value, onCommit, ...props }) {
  const [v, setV] = useState(value || '')
  const d = useDebounced(v)
  useEffect(() => setV(value || ''), [value])
  useEffect(() => {
    if ((d || '') !== (value || '')) onCommit(d)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d])
  return <input value={v} onChange={(e) => setV(e.target.value)} {...props} />
}

function toggleInList(csv, value) {
  const set = new Set((csv || '').split(',').filter(Boolean))
  if (set.has(value)) set.delete(value)
  else set.add(value)
  return [...set].join(',')
}

export function Filters({ query, setQuery, scope, kindOf }) {
  const { t, lang, num } = useI18n()

  const kinds = useMemo(() => new Set(scope.map(kindOf)), [scope, kindOf])
  const cars = useMemo(() => scope.filter((p) => kindOf(p) === 'car'), [scope, kindOf])
  const parts = useMemo(() => scope.filter((p) => kindOf(p) === 'part'), [scope, kindOf])

  const makes = useMemo(() => [...new Set(cars.map((p) => p.specs?.make).filter(Boolean))].sort(), [cars])
  const years = useMemo(() => {
    const ys = cars.map((p) => Number(p.specs?.year)).filter(Boolean)
    if (!ys.length) return []
    const lo = Math.min(...ys)
    const hi = Math.max(...ys)
    return Array.from({ length: hi - lo + 1 }, (_, i) => hi - i)
  }, [cars])
  const fits = useMemo(
    () => [...new Set(parts.flatMap((p) => tagList(p.specs?.compatibility, lang)))].filter((x) => !/\d/.test(x)).sort(),
    [parts, lang],
  )
  const fuelsPresent = useMemo(() => new Set(cars.map((p) => p.specs?.fuel)), [cars])

  const set = (patch) => setQuery(patch)

  return (
    <div className="filters">
      <div className="fgroup">
        <label className="fgroup__label" htmlFor="f-q">{t('f.search')}</label>
        <div className="inputicon">
          <Icon name="search" size={18} />
          <DebouncedInput id="f-q" type="search" value={query.q} onCommit={(v) => set({ q: v })} placeholder={t('search.placeholder')} />
        </div>
      </div>

      <div className="fgroup">
        <span className="fgroup__label">{t('f.price')}</span>
        <div className="pair">
          <DebouncedInput type="number" inputMode="numeric" min="0" value={query.min} onCommit={(v) => set({ min: v })} placeholder={`€ ${t('f.min')}`} aria-label={`${t('f.price')} ${t('f.min')}`} />
          <span className="muted">–</span>
          <DebouncedInput type="number" inputMode="numeric" min="0" value={query.max} onCommit={(v) => set({ max: v })} placeholder={`€ ${t('f.max')}`} aria-label={`${t('f.price')} ${t('f.max')}`} />
        </div>
      </div>

      {kinds.has('car') && (
        <>
          {kinds.size > 1 && <p className="fsection"><Icon name="car" size={16} /> {t('f.carOnly')}</p>}
          {makes.length > 0 && (
            <div className="fgroup">
              <label className="fgroup__label" htmlFor="f-make">{t('f.make')}</label>
              <select id="f-make" value={query.make || ''} onChange={(e) => set({ make: e.target.value })}>
                <option value="">{t('f.anyMake')}</option>
                {makes.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          )}
          {years.length > 0 && (
            <div className="fgroup">
              <span className="fgroup__label">{t('f.year')}</span>
              <div className="pair">
                <select value={query.ymin || ''} onChange={(e) => set({ ymin: e.target.value })} aria-label={`${t('f.year')} ${t('f.from')}`}>
                  <option value="">{t('f.from')}</option>
                  {[...years].reverse().map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
                <span className="muted">–</span>
                <select value={query.ymax || ''} onChange={(e) => set({ ymax: e.target.value })} aria-label={`${t('f.year')} ${t('f.to')}`}>
                  <option value="">{t('f.to')}</option>
                  {years.map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
            </div>
          )}
          <div className="fgroup">
            <label className="fgroup__label" htmlFor="f-km">{t('f.km')}</label>
            <select id="f-km" value={query.km || ''} onChange={(e) => set({ km: e.target.value })}>
              <option value="">{t('f.any')}</option>
              {KM_STEPS.map((k) => <option key={k} value={k}>{`≤ ${num(k)} km`}</option>)}
            </select>
          </div>
          <div className="fgroup">
            <span className="fgroup__label">{t('f.fuel')}</span>
            <div className="toggles">
              {OPTIONS.fuel.filter((o) => fuelsPresent.has(o.v) || (query.fuel || '').includes(o.v)).map((o) => {
                const on = (query.fuel || '').split(',').includes(o.v)
                return (
                  <button key={o.v} type="button" className={`toggle ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => set({ fuel: toggleInList(query.fuel, o.v) })}>
                    {o[lang]}
                  </button>
                )
              })}
            </div>
          </div>
          <div className="fgroup">
            <span className="fgroup__label">{t('f.gear')}</span>
            <div className="seg seg--block seg--sm">
              {[{ v: '', nl: t('f.any'), en: t('f.any') }, ...OPTIONS.transmission].map((o) => (
                <button key={o.v || 'any'} type="button" className={(query.gear || '') === o.v ? 'on' : ''} aria-pressed={(query.gear || '') === o.v} onClick={() => set({ gear: o.v })}>
                  {o[lang]}
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {kinds.has('part') && (
        <>
          {kinds.size > 1 && <p className="fsection"><Icon name="gear" size={16} /> {t('f.partOnly')}</p>}
          <div className="fgroup">
            <span className="fgroup__label">{t('f.cond')}</span>
            <div className="toggles">
              {OPTIONS.condition.map((o) => {
                const on = (query.cond || '').split(',').includes(o.v)
                return (
                  <button key={o.v} type="button" className={`toggle ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => set({ cond: toggleInList(query.cond, o.v) })}>
                    {o[lang]}
                  </button>
                )
              })}
            </div>
          </div>
          {fits.length > 0 && (
            <div className="fgroup">
              <label className="fgroup__label" htmlFor="f-fit">{t('f.fits')}</label>
              <select id="f-fit" value={query.fit || ''} onChange={(e) => set({ fit: e.target.value })}>
                <option value="">{t('f.anyFit')}</option>
                {fits.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export function EmptyState({ icon = 'search', title, text, children }) {
  return (
    <div className="empty">
      <span className="empty__icon"><Icon name={icon} size={30} strokeWidth={1.5} /></span>
      <h2 className="h3">{title}</h2>
      {text && <p className="muted">{text}</p>}
      {children}
    </div>
  )
}
