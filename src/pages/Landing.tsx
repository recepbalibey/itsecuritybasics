import { Link } from 'react-router-dom'
import { ArrowRight, Layers, Radio, Target } from 'lucide-react'
import { Button } from '../design-system/Button'
import { useI18n } from '../i18n'

export function Landing() {
  const { t } = useI18n()
  return (
    <div className="landing screen-enter">
      <div className="container landing__inner">
        <div className="landing__eyebrow">
          <span className="text-label accent-text">{t('pages.landing.eyebrow')}</span>
        </div>

        <h1 className="text-hero landing__title">
          {t('pages.landing.titleA')}
          <br />
          {t('pages.landing.titleB')}
        </h1>

        <p className="landing__lead muted">{t('pages.landing.lead')}</p>

        <div className="landing__facts">
          <span className="fact">
            <LayersIcon /> {t('pages.landing.factClasses', { n: 8 })}
          </span>
          <span className="fact">
            <RadioIcon /> {t('pages.landing.factSims')}
          </span>
          <span className="fact">
            <TargetIcon /> {t('pages.landing.factConcepts')}
          </span>
        </div>

        <div className="landing__actions">
          <Link to="/class/1">
            <Button size="md">
              {t('pages.landing.startClass1')}
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
            </Button>
          </Link>
          <Link to="/classes" className="landing__secondary">
            <Button variant="secondary">{t('pages.landing.browseAll')}</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}

const LayersIcon = () => <Layers size={15} strokeWidth={1.75} aria-hidden />
const RadioIcon = () => <Radio size={15} strokeWidth={1.75} aria-hidden />
const TargetIcon = () => <Target size={15} strokeWidth={1.75} aria-hidden />