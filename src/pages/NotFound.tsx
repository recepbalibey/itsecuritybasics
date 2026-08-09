import { Link } from 'react-router-dom'
import { Button } from '../design-system/Button'
import { useI18n } from '../i18n'

export function NotFound() {
  const { t } = useI18n()
  return (
    <div className="page screen-enter">
      <div className="container">
        <div className="state-block">
          <p className="text-label muted">{t('pages.notFound.code')}</p>
          <h1 className="text-section">{t('pages.notFound.title')}</h1>
          <p className="muted">{t('pages.notFound.body')}</p>
          <Link to="/">
            <Button variant="secondary">{t('pages.notFound.backHome')}</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}