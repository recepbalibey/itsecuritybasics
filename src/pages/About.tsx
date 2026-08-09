import { useI18n } from '../i18n'

export function About() {
  const { t } = useI18n()
  return (
    <div className="page screen-enter">
      <div className="container stack-5" style={{ maxWidth: 720 }}>
        <header className="page-head">
          <p className="text-label muted">{t('pages.about.eyebrow')}</p>
          <h1 className="text-section">{t('pages.about.title')}</h1>
        </header>
        <div className="stack-4 muted">
          <p>{t('pages.about.p1')}</p>
          <p>{t('pages.about.p2')}</p>
          <p>{t('pages.about.p3')}</p>
        </div>
        <div className="panel panel--inset stack-3" style={{ padding: 'var(--space-4)' }}>
          <span className="text-label muted">{t('pages.about.designLabel')}</span>
          <p className="muted">{t('pages.about.designBody')}</p>
        </div>
      </div>
    </div>
  )
}