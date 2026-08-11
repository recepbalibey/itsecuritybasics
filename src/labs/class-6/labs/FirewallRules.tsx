import { useState } from 'react'
import { ArrowRight, Plus, Trash2 } from 'lucide-react'
import { LabFrame, Callout, Hint } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass6Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { STARTER_RULES, PACKET_SCENARIOS } from '../data'
import { evaluatePacket } from '../logic/firewall'
import type { FirewallRule, DefaultPolicy } from '../logic/firewall'
import type { Lab6Action, Lab6State } from '../types'

const defaultPolicyOptions: { key: DefaultPolicy; label: string }[] = [
  { key: 'DENY', label: 'Default DENY (safer)' },
  { key: 'ALLOW', label: 'Default ALLOW' },
]

interface Props {
  num: number
  isDone: boolean
  state: Lab6State
  dispatch: (a: Lab6Action) => void
  onComplete: () => void
}

export function FirewallRules({ num, isDone, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass6Copy()
  const lab = labs[num - 1]

  const [phase, setPhase] = useState<1 | 2 | 3>(1)
  const [showBuilder, setShowBuilder] = useState(false)
  const [customRules, setCustomRules] = useState<FirewallRule[]>([])
  const [newRule, setNewRule] = useState<Partial<FirewallRule>>({
    action: 'ALLOW', source: 'ANY', destination: '', protocol: 'TCP', sourcePort: 'ANY', destinationPort: 'ANY' as const, direction: 'INBOUND', description: '',
  })
  const [testResult, setTestResult] = useState<string | null>(null)
  const [defaultPolicy, setDefaultPolicy] = useState<DefaultPolicy | null>(null)
  const [ruleDispatched, setRuleDispatched] = useState(false)

  const hasMissionRule = customRules.some((r) =>
    r.action === 'ALLOW' && r.destination === '192.0.2.20' && r.destinationPort === 443 && r.protocol === 'TCP' && r.direction === 'INBOUND',
  )

  const canContinue = hasMissionRule && defaultPolicy !== null && !isDone

  const handleAddRule = () => {
    if (!newRule.destination || !newRule.destinationPort || !newRule.description) return
    const rule: FirewallRule = {
      id: Date.now(),
      priority: customRules.length + 100,
      action: (newRule.action as FirewallRule['action']) || 'ALLOW',
      source: newRule.source || 'ANY',
      destination: newRule.destination || '',
      protocol: (newRule.protocol as FirewallRule['protocol']) || 'ANY',
      sourcePort: newRule.sourcePort || 'ANY',
      destinationPort: typeof newRule.destinationPort === 'string' ? parseInt(newRule.destinationPort) : newRule.destinationPort || 0,
      direction: (newRule.direction as FirewallRule['direction']) || 'ANY',
      enabled: true,
      description: newRule.description || '',
    }
    setCustomRules([...customRules, rule])
    setNewRule({ action: 'ALLOW', source: 'ANY', destination: '', protocol: 'TCP', sourcePort: 'ANY', destinationPort: 'ANY' as const, direction: 'INBOUND', description: '' })
    setShowBuilder(false)

    if (
      rule.action === 'ALLOW' && rule.destination === '192.0.2.20' && rule.destinationPort === 443 && rule.protocol === 'TCP' && rule.direction === 'INBOUND'
    ) {
      setPhase(2)
    }
  }

  const handleDeleteRule = (id: number) => {
    setCustomRules(customRules.filter((r) => r.id !== id))
  }

  const handleTest = () => {
    const allRules = [...customRules, ...STARTER_RULES]
    const testPacket = PACKET_SCENARIOS[0]
    const result = evaluatePacket(testPacket, allRules, defaultPolicy || 'DENY')
    setTestResult(result.reason)
  }

  const handlePolicySelect = (key: DefaultPolicy) => {
    setDefaultPolicy(key)
    if (!ruleDispatched) {
      dispatch({ type: 'ADD_RULE', ok: true })
      setRuleDispatched(true)
    }
  }

  const allRules = [...customRules, ...STARTER_RULES]

  if (phase === 1) {
    return (
      <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
        <div className="stack-5">
          <Callout label={t('c6.rules.phase1Title')}>
            <p className="muted">{t('c6.rules.phase1Lead')}</p>
          </Callout>

          <div className="c6-rule-table">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>{t('c6.rules.th.action')}</th>
                  <th>{t('c6.rules.th.source')}</th>
                  <th>{t('c6.rules.th.dest')}</th>
                  <th>{t('c6.rules.th.proto')}</th>
                  <th>{t('c6.rules.th.port')}</th>
                  <th>{t('c6.rules.th.dir')}</th>
                  <th>{t('c6.rules.th.desc')}</th>
                </tr>
              </thead>
              <tbody>
                {allRules.map((rule) => (
                  <tr key={rule.id}>
                    <td className="mono">{rule.priority}</td>
                    <td><span className={'tag' + (rule.action === 'ALLOW' ? ' tag--accent' : ' tag--neutral')}>{rule.action}</span></td>
                    <td className="mono">{rule.source}</td>
                    <td className="mono">{rule.destination}</td>
                    <td className="mono">{rule.protocol}</td>
                    <td className="mono">{String(rule.destinationPort)}</td>
                    <td className="mono">{rule.direction}</td>
                    <td>{rule.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="row">
            <Button onClick={() => setShowBuilder(!showBuilder)}>
              <Plus size={16} strokeWidth={1.75} aria-hidden />
              {t('c6.rules.addRule')}
            </Button>
          </div>

          {showBuilder ? (
            <Callout label={t('c6.rules.builderTitle')} tone="neutral">
              <div className="c6-rule-builder">
                <div className="c6-rule-builder__row">
                  <label>
                    <span className="text-label muted">{t('c6.rules.field.action')}</span>
                    <select className="input" value={newRule.action} onChange={(e) => setNewRule({ ...newRule, action: e.target.value as FirewallRule['action'] })}>
                      <option value="ALLOW">ALLOW</option>
                      <option value="DENY">DENY</option>
                    </select>
                  </label>
                  <label>
                    <span className="text-label muted">{t('c6.rules.field.dir')}</span>
                    <select className="input" value={newRule.direction} onChange={(e) => setNewRule({ ...newRule, direction: e.target.value as FirewallRule['direction'] })}>
                      <option value="INBOUND">INBOUND</option>
                      <option value="OUTBOUND">OUTBOUND</option>
                      <option value="ANY">ANY</option>
                    </select>
                  </label>
                  <label>
                    <span className="text-label muted">{t('c6.rules.field.source')}</span>
                    <input type="text" value={String(newRule.source)} onChange={(e) => setNewRule({ ...newRule, source: e.target.value })} />
                  </label>
                  <label>
                    <span className="text-label muted">{t('c6.rules.field.dest')}</span>
                    <input type="text" value={String(newRule.destination)} onChange={(e) => setNewRule({ ...newRule, destination: e.target.value })} />
                  </label>
                  <label>
                    <span className="text-label muted">{t('c6.rules.field.proto')}</span>
                    <select className="input" value={String(newRule.protocol)} onChange={(e) => setNewRule({ ...newRule, protocol: e.target.value as FirewallRule['protocol'] })}>
                      <option value="TCP">TCP</option>
                      <option value="UDP">UDP</option>
                      <option value="ANY">ANY</option>
                    </select>
                  </label>
                  <label>
                    <span className="text-label muted">{t('c6.rules.field.port')}</span>
                    <input type="text" value={String(newRule.destinationPort)} onChange={(e) => setNewRule({ ...newRule, destinationPort: e.target.value === '' ? 'ANY' as const : Number(e.target.value) as number })} />
                  </label>
                  <label>
                    <span className="text-label muted">{t('c6.rules.field.desc')}</span>
                    <input type="text" value={String(newRule.description)} onChange={(e) => setNewRule({ ...newRule, description: e.target.value })} />
                  </label>
                </div>
                <div className="row">
                  <Button onClick={handleAddRule}>{t('c6.rules.saveRule')}</Button>
                </div>
              </div>
            </Callout>
          ) : null}

          <Hint visible={!hasMissionRule && customRules.length > 0} label={t('c6.rules.hintTitle')}>
            <p className="muted">{t('c6.rules.missionHint')}</p>
            <p className="mono">ALLOW ANY → 192.0.2.20 : TCP : 443 INBOUND</p>
          </Hint>

          {hasMissionRule ? (
            <div className="row">
              <Button onClick={() => setPhase(2)}>
                {t('c6.rules.nextPhase')}
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
              </Button>
            </div>
          ) : null}
        </div>
      </LabFrame>
    )
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={phase === 2 ? t('c6.rules.phase2Title') : t('c6.rules.phase3Title')}>
          <p className="muted">
            {phase === 2 ? t('c6.rules.phase2Lead') : t('c6.rules.phase3Lead')}
          </p>
        </Callout>

        {phase === 2 ? (
          <>
            <div className="c6-rule-table">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>{t('c6.rules.th.action')}</th>
                    <th>{t('c6.rules.th.source')}</th>
                    <th>{t('c6.rules.th.dest')}</th>
                    <th>{t('c6.rules.th.proto')}</th>
                    <th>{t('c6.rules.th.port')}</th>
                    <th>{t('c6.rules.th.dir')}</th>
                    <th>{t('c6.rules.th.desc')}</th>
                  </tr>
                </thead>
                <tbody>
                  {customRules.filter((r) => r.action === 'ALLOW' && r.destination === '192.0.2.20' && r.destinationPort === 443).map((rule) => (
                    <tr key={rule.id}>
                      <td className="mono">{rule.priority}</td>
                      <td><span className="tag tag--accent">{rule.action}</span></td>
                      <td className="mono">{rule.source}</td>
                      <td className="mono">{rule.destination}</td>
                      <td className="mono">{rule.protocol}</td>
                      <td className="mono">{String(rule.destinationPort)}</td>
                      <td className="mono">{rule.direction}</td>
                      <td>{rule.description}</td>
                      <td>
                        <button type="button" className="iconbtn" onClick={() => handleDeleteRule(rule.id)} aria-label={t('c6.rules.deleteRule')}>
                          <Trash2 size={14} strokeWidth={1.5} aria-hidden />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="row">
              <Button onClick={handleTest}>{t('c6.rules.testBtn')}</Button>
            </div>

            {testResult ? (
              <Status tone="accent" icon="check">
                {testResult}
              </Status>
            ) : null}

            <div className="row">
              <Button onClick={() => setPhase(3)}>
                {t('c6.rules.nextPhase')}
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
              </Button>
            </div>
          </>
        ) : (
          <>
            <p className="muted">{t('c6.rules.policyQuestion')}</p>
            <div className="stack-2">
              {defaultPolicyOptions.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  className={'c5-decision' + (defaultPolicy === opt.key ? ' is-selected' : '') + (opt.key === 'DENY' ? ' is-correct' : '')}
                  onClick={() => handlePolicySelect(opt.key)}
                  disabled={isDone}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {defaultPolicy === 'DENY' ? (
              <Status tone="accent" icon="check">
                {t('c6.rules.policyCorrect')}
              </Status>
            ) : defaultPolicy === 'ALLOW' ? (
              <Status tone="neutral" icon="info">
                {t('c6.rules.policyWarn')}
              </Status>
            ) : null}

            {canContinue ? (
              <div className="row">
                <Button onClick={onComplete}>
                  {t('c6.common.continue')}
                  <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
                </Button>
              </div>
            ) : null}
          </>
        )}
      </div>
    </LabFrame>
  )
}
