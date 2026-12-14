// Monthly payment calculator with sliders (car loan / financial lease).
import { useId, useMemo, useState } from 'react'
import { useI18n } from '../lib/i18n.jsx'
import { useApp } from '../state/AppContext.jsx'
import { monthlyPayment } from '../lib/finance.js'
import { Icon } from './Icon.jsx'

function Range({ label, value, min, max, step, onChange, display }) {
  const id = useId()
  const pct = ((value - min) / (max - min)) * 100
  return (
    <div className="range">
      <div className="range__top">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>{display}</output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ '--p': `${pct}%` }}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  )
}

export function FinanceCalculator({ product, title }) {
  const { t, money, lang } = useI18n()
  const { openInquiry } = useApp()
  const price = Number(product.price) || 0
  const [mode, setMode] = useState('loan')
  const [downPct, setDownPct] = useState(10)
  const [months, setMonths] = useState(60)
  const [apr, setApr] = useState(7.9)
  const [balloonPct, setBalloonPct] = useState(25)

  const maxMonths = mode === 'lease' ? 72 : 96
  const term = Math.min(months, maxMonths)
  const down = Math.round((price * downPct) / 100 / 50) * 50
  const balloon = mode === 'lease' ? Math.round((price * balloonPct) / 100 / 50) * 50 : 0
  const r = useMemo(() => monthlyPayment({ price, down, months: term, apr, balloon }), [price, down, term, apr, balloon])
  const pctText = (v) => `${v.toFixed(1).replace('.', lang === 'nl' ? ',' : '.')}%`
  const monthly = Math.round(r.monthly)

  return (
    <section className="fin" aria-labelledby="fin-title">
      <div className="fin__head">
        <h2 id="fin-title" className="h3"><Icon name="calc" /> {t('fin.title')}</h2>
        <div className="seg" role="tablist">
          {['loan', 'lease'].map((m) => (
            <button key={m} type="button" role="tab" aria-selected={mode === m} className={mode === m ? 'on' : ''} onClick={() => setMode(m)}>
              {t(m === 'loan' ? 'fin.loan' : 'fin.lease')}
            </button>
          ))}
        </div>
      </div>

      <div className="fin__body">
        <div className="fin__controls">
          <Range label={t('fin.down')} value={downPct} min={0} max={50} step={5} onChange={setDownPct} display={`${money(down)} · ${downPct}%`} />
          <Range label={t('fin.term')} value={term} min={12} max={maxMonths} step={12} onChange={setMonths} display={t('fin.months', { n: term })} />
          <Range label={t('fin.rate')} value={apr} min={2.9} max={14.9} step={0.1} onChange={(v) => setApr(Math.round(v * 10) / 10)} display={pctText(apr)} />
          {mode === 'lease' && (
            <Range label={t('fin.balloon')} value={balloonPct} min={0} max={40} step={5} onChange={setBalloonPct} display={`${money(balloon)} · ${balloonPct}%`} />
          )}
        </div>

        <div className="fin__result">
          <span className="fin__label">{t('fin.perMonth')}</span>
          <strong className="fin__amount" aria-live="polite">{money(monthly)}</strong>
          <dl className="fin__list">
            <div><dt>{t('fin.credit')}</dt><dd>{money(Math.round(r.credit))}</dd></div>
            <div><dt>{t('fin.interest')}</dt><dd>{money(Math.round(r.interest))}</dd></div>
            {mode === 'lease' && <div><dt>{t('fin.final')}</dt><dd>{money(balloon)}</dd></div>}
            <div className="fin__total"><dt>{t('fin.total')}</dt><dd>{money(Math.round(r.total))}</dd></div>
          </dl>
          <button
            type="button"
            className="btn btn--primary btn--block"
            onClick={() =>
              openInquiry({
                product,
                type: 'question',
                message: t('fin.message', { title, down: money(down), months: term, monthly: money(monthly) }),
              })
            }
          >
            {t('fin.request')}
          </button>
        </div>
      </div>

      <p className="fin__warn"><Icon name="alert" size={18} /> {t('fin.warning')}</p>
      <p className="fin__note">{t('fin.note')}</p>
    </section>
  )
}
