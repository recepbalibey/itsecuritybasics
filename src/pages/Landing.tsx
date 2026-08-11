import { Link } from 'react-router-dom'
import { ArrowRight, Layers, Radio, Target, Shield, Play, Eye, Lightbulb, Zap } from 'lucide-react'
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
          <span className="fact"><Layers size={15} strokeWidth={1.75} aria-hidden />{t('pages.landing.factClasses', { n: 8 })}</span>
          <span className="fact"><Radio size={15} strokeWidth={1.75} aria-hidden />{t('pages.landing.factSims')}</span>
          <span className="fact"><Target size={15} strokeWidth={1.75} aria-hidden />{t('pages.landing.factConcepts')}</span>
        </div>

        <div className="landing__actions">
          <Link to="/class/1"><Button size="md">{t('pages.landing.startClass1')}<ArrowRight size={16} strokeWidth={1.75} aria-hidden /></Button></Link>
          <Link to="/classes" className="landing__secondary"><Button variant="secondary">{t('pages.landing.browseAll')}</Button></Link>
        </div>

        <div className="landing__model hologram-zone" style={{ marginTop: 'var(--space-7)', padding: 'var(--space-5)', borderRadius: 'var(--radius)', border: '1px solid var(--glass-border)', background: 'var(--glass-bg)', backdropFilter: 'blur(12px)' }}>
          <span className="text-label muted" style={{ marginBottom: 'var(--space-3)', display: 'block', textAlign: 'center' }}>How every lab works</span>
          <div className="landing__flow">
            <FlowStep icon={Lightbulb} label="Briefing" color="var(--color-accent)" />
            <FlowArrow />
            <FlowStep icon={Target} label="Predict" />
            <FlowArrow />
            <FlowStep icon={Play} label="Act" />
            <FlowArrow />
            <FlowStep icon={Eye} label="Observe" />
            <FlowArrow />
            <FlowStep icon={Lightbulb} label="Explain" />
            <FlowArrow />
            <FlowStep icon={Zap} label="Challenge" />
          </div>
        </div>

        <div className="landing__shield" style={{ marginTop: 'var(--space-6)', textAlign: 'center' }}>
          <Shield size={28} strokeWidth={1.5} style={{ color: 'var(--color-accent-bright)', opacity: .5 }} />
          <p className="muted" style={{ marginTop: 'var(--space-2)', fontSize: 13 }}>Fully client-side. No real networks, no real attacks, no credentials stored.</p>
        </div>
      </div>
    </div>
  )
}

function FlowStep({ icon: Icon, label, color }: { icon: typeof Zap; label: string; color?: string }) {
  return (
    <div className="landing__flow-step">
      <div className="landing__flow-icon" style={color ? { borderColor: color, color } : {}}>
        <Icon size={16} strokeWidth={1.5} />
      </div>
      <span className="text-label" style={{ fontSize: 10 }}>{label}</span>
    </div>
  )
}

function FlowArrow() {
  return <span className="landing__flow-arrow" style={{ color: 'var(--color-accent)', fontSize: 18 }}>→</span>
}