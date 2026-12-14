import { useI18n } from '../lib/i18n.jsx'
import { EmptyState } from '../components/Filters.jsx'

export function NotFoundPage() {
  const { t } = useI18n()
  return (
    <div className="wrap page">
      <EmptyState icon="alert" title={t('notfound.title')} text={t('notfound.text')}>
        <div className="row gap-s center-row">
          <a className="btn btn--primary" href="#/">{t('nav.home')}</a>
          <a className="btn btn--ghost" href="#/catalog">{t('nav.catalog')}</a>
        </div>
      </EmptyState>
    </div>
  )
}
