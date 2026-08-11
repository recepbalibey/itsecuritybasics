import { useI18n } from '../i18n'
import { Shield, Layers, Cpu, Globe, Lock, Eye } from 'lucide-react'

export function About() {
  const { t } = useI18n()
  return (
    <div className="page screen-enter">
      <div className="container" style={{ maxWidth: 780 }}>
        <header className="page-head">
          <p className="text-label muted">{t('pages.about.eyebrow')}</p>
          <h1 className="text-section">{t('pages.about.title')}</h1>
        </header>

        <div className="stack-4 muted" style={{ marginTop: 'var(--space-5)' }}>
          <p>{t('pages.about.p1')}</p>
          <p>{t('pages.about.p2')}</p>
          <p>{t('pages.about.p3')}</p>
        </div>

        <div className="about-arch" style={{ marginTop: 'var(--space-6)', padding: 'var(--space-5)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius)', background: 'var(--glass-bg)', backdropFilter: 'blur(12px)' }}>
          <span className="text-label muted" style={{ display: 'block', textAlign: 'center', marginBottom: 'var(--space-4)' }}>Architecture</span>
          <div className="about-arch__flow">
            <ArchCard icon={Layers} title="User Interface" desc="React components, one question per screen, progress rail, glass effects" />
            <span className="about-arch__arrow">→</span>
            <ArchCard icon={Cpu} title="Simulation Engine" desc="Pure TypeScript, deterministic, zero side effects, 222 tests cover every engine" />
            <span className="about-arch__arrow">→</span>
            <ArchCard icon={Eye} title="Visual Feedback" desc="Accent glow, holographic depth, animated reveals, status communication" />
          </div>
          <div className="about-arch__bottom" style={{ textAlign: 'center', marginTop: 'var(--space-4)' }}>
            <span className="tag tag--accent">localStorage persistence</span>
            <span className="tag" style={{ marginLeft: 4 }}>EN + DE i18n</span>
            <span className="tag" style={{ marginLeft: 4 }}>222 automated tests</span>
          </div>
        </div>

        <div className="about-safety" style={{ marginTop: 'var(--space-5)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 'var(--space-3)' }}>
          <SafetyCard icon={Shield} label="Fully simulated" desc="No real networks, no real exploits, no external connections." />
          <SafetyCard icon={Lock} label="No credentials" desc="Passwords analyzed in memory only. Nothing stored or sent." />
          <SafetyCard icon={Globe} label="Fictional data" desc="All IPs, domains, emails and users are synthetic examples." />
        </div>

        <div style={{ marginTop: 'var(--space-6)', textAlign: 'center' }}>
          <span className="text-label muted">Built for the bachelor's course IT Security Basics</span>
        </div>
      </div>
    </div>
  )
}

function ArchCard({ icon: Icon, title, desc }: { icon: typeof Shield; title: string; desc: string }) {
  return (
    <div className="c8-profile__chip" style={{ textAlign: 'center', minWidth: 160 }}>
      <Icon size={22} strokeWidth={1.5} style={{ color: 'var(--color-accent-bright)', marginBottom: 'var(--space-2)' }} />
      <p className="text-label">{title}</p>
      <p className="muted" style={{ fontSize: 12, marginTop: 4 }}>{desc}</p>
    </div>
  )
}

function SafetyCard({ icon: Icon, label, desc }: { icon: typeof Shield; label: string; desc: string }) {
  return (
    <div className="c2-panel" style={{ textAlign: 'center' }}>
      <Icon size={20} strokeWidth={1.5} style={{ color: 'var(--color-accent-bright)', marginBottom: 'var(--space-2)' }} />
      <span className="text-label">{label}</span>
      <p className="muted" style={{ fontSize: 12, marginTop: 4 }}>{desc}</p>
    </div>
  )
}