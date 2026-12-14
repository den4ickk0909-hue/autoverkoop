import { useApp } from '../state/AppContext.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { useRoute } from '../lib/router.js'
import { Icon } from './Icon.jsx'
import { SmartImage } from './SmartImage.jsx'

export function CompareBar() {
  const { compareItems, removeCompare, clearCompare, kindOf } = useApp()
  const { t, tr } = useI18n()
  const route = useRoute()
  const hidden = !compareItems.length || ['compare', 'admin'].includes(route.parts[0])
  if (hidden) return null
  return (
    <div className="cmpbar" role="region" aria-label={t('cmp.title')}>
      <div className="cmpbar__items">
        {compareItems.map((p) => (
          <div key={p.id} className="cmpbar__item" title={tr(p.title)}>
            <SmartImage src={p.images?.[0]} alt={tr(p.title)} width={160} kind={kindOf(p)} />
            <button type="button" onClick={() => removeCompare(p.id)} aria-label={`${t('cmp.remove')}: ${tr(p.title)}`}>
              <Icon name="close" size={12} strokeWidth={2.4} />
            </button>
          </div>
        ))}
      </div>
      <span className="cmpbar__count">{t('cmp.selected', { n: compareItems.length })}</span>
      <button type="button" className="btn btn--ghost btn--sm hide-xs" onClick={clearCompare}>{t('cmp.clear')}</button>
      <a href="#/compare" className="btn btn--primary btn--sm">
        <Icon name="compare" size={16} /> {t('cmp.now')}
      </a>
    </div>
  )
}
