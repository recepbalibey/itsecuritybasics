import { useState } from 'react'
import { ArrowRight, Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react'
import { LabFrame, Callout, Hint } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass6Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { evaluatePacket, exposureCount } from '../logic/firewall'
import { STARTER_RULES, CHALLENGE_TESTS } from '../data'
import type { FirewallRule } from '../logic/firewall'
import type { Lab6Action, Lab6State } from '../types'

const REQUIREMENTS = [
  { id: 1, textKey: 'c6.challenge.req1' },
  { id: 2, textKey: 'c6.challenge.req2' },
  { id: 3, textKey: 'c6.challenge.req3' },
  { id: 4, textKey: 'c6.challenge.req4' },
  { id: 5, textKey: 'c6.challenge.req5' },
  { id: 6, textKey: 'c6.challenge.req6' },
  { id: 7, textKey: 'c6.challenge.req7' },
  { id: 8, textKey: 'c6.challenge.req8' },
]

interface Props {
  num: number
  isDone: boolean
  state: Lab6State
  dispatch: (a: Lab6Action) => void
  onComplete: () => void
}

export function FinalChallenge({ num, isDone, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass6Copy()
  const lab = labs[num - 1]

  const [rules, setRules] = useState<FirewallRule[]>(() => STARTER_RULES.map((r) => ({ ...r })))
  const [showBuilder, setShowBuilder] = useState(false)
  const [newRule, setNewRule] = useState<Partial<FirewallRule>>({
    action: 'ALLOW', source: 'ANY', destination: '', protocol: 'TCP', sourcePort: 'ANY', destinationPort: 'ANY' as const, direction: 'INBOUND', description: '',
  })
  const [testResults, setTestResults] = useState<{ passed: boolean; id: number; description: string }[] | null>(null)
  const [exposureScore, setExposureScore] = useState<number | null>(null)
  const [evaluated, setEvaluated] = useState(false)

  const addRule = () => {
    if (!newRule.destination || !newRule.destinationPort || !newRule.description) return
    const rule: FirewallRule = {
      id: Date.now(),
      priority: rules.length + 100,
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
    setRules([...rules, rule])
    setNewRule({ action: 'ALLOW', source: 'ANY', destination: '', protocol: 'TCP', sourcePort: 'ANY', destinationPort: 'ANY' as const, direction: 'INBOUND', description: '' })
    setShowBuilder(false)
    setTestResults(null)
    setEvaluated(false)
  }

  const deleteRule = (id: number) => {
    setRules(rules.filter((r) => r.id !== id))
    setTestResults(null)
    setEvaluated(false)
  }

  const toggleRuleEnabled = (id: number) => {
    if (isDone) return
    setRules(rules.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)))
    setTestResults(null)
    setEvaluated(false)
  }

  const moveRule = (index: number, dir: 'up' | 'down') => {
    if (isDone) return
    const next = [...rules]
    const target = dir === 'up' ? index - 1 : index + 1
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    setRules(next.map((r, i) => ({ ...r, priority: i + 1 })))
    setTestResults(null)
    setEvaluated(false)
  }

  const handleRunTests = () => {
    const enabled = rules.filter((r) => r.enabled)
    const ordered = enabled.map((r, i) => ({ ...r, priority: i + 1 }))
    const results = CHALLENGE_TESTS.map((test) => {
      const evaluation = evaluatePacket(test.packet, ordered, 'DENY')
      return {
        passed: evaluation.action === test.expectedAction,
        id: test.id,
        description: test.description,
      }
    })
    setTestResults(results)
    setEvaluated(true)
    const score = results.filter((r) => r.passed).length
    dispatch({ type: 'SET_CHALLENGE', score, max: CHALLENGE_TESTS.length })
  }

  const handleCheckExposure = () => {
    setExposureScore(exposureCount(rules.filter((r) => r.enabled)))
  }

  const allPassed = testResults?.every((r) => r.passed) ?? false
  const canContinue = evaluated && !isDone

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c6.challenge.lead')}>
          <div className="stack-2">
            {REQUIREMENTS.map((req) => (
              <div key={req.id} className="c6-mission__chain-row">
                <span className="c6-mission__chain-num">{req.id}</span>
                <span className="muted">{t(req.textKey)}</span>
              </div>
            ))}
          </div>
        </Callout>

        <div className="c6-rule-table">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>{t('c6.challenge.th.action')}</th>
                <th>{t('c6.challenge.th.source')}</th>
                <th>{t('c6.challenge.th.dest')}</th>
                <th>{t('c6.challenge.th.proto')}</th>
                <th>{t('c6.challenge.th.port')}</th>
                <th>{t('c6.challenge.th.dir')}</th>
                <th>{t('c6.challenge.th.desc')}</th>
                <th>{t('c6.challenge.th.move')}</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rules.map((rule, i) => (
                <tr key={rule.id} style={{ opacity: rule.enabled ? 1 : 0.45 }}>
                  <td className="mono">{i + 1}</td>
                  <td>
                    <label className="c5-evidence__item" style={{ display: 'inline-flex' }}>
                      <input
                        type="checkbox"
                        checked={rule.enabled}
                        onChange={() => toggleRuleEnabled(rule.id)}
                        disabled={isDone}
                      />
                      <span className={'tag' + (rule.action === 'ALLOW' ? ' tag--accent' : ' tag--neutral')}>
                        {rule.action}
                      </span>
                    </label>
                  </td>
                  <td className="mono">{rule.source}</td>
                  <td className="mono">{rule.destination}</td>
                  <td className="mono">{rule.protocol}</td>
                  <td className="mono">{String(rule.destinationPort)}</td>
                  <td className="mono">{rule.direction}</td>
                  <td>{rule.description}</td>
                  <td>
                    <div className="row">
                      <button type="button" className="iconbtn" onClick={() => moveRule(i, 'up')} disabled={isDone || i === 0} aria-label={t('c6.challenge.moveUp')}>
                        <ArrowUp size={14} strokeWidth={1.5} />
                      </button>
                      <button type="button" className="iconbtn" onClick={() => moveRule(i, 'down')} disabled={isDone || i === rules.length - 1} aria-label={t('c6.challenge.moveDown')}>
                        <ArrowDown size={14} strokeWidth={1.5} />
                      </button>
                    </div>
                  </td>
                  <td>
                    <button type="button" className="iconbtn" onClick={() => deleteRule(rule.id)} disabled={isDone} aria-label={t('c6.challenge.deleteRule')}>
                      <Trash2 size={14} strokeWidth={1.5} aria-hidden />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="row" style={{ gap: 'var(--space-2)' }}>
          <Button onClick={() => setShowBuilder(!showBuilder)}>
            <Plus size={16} strokeWidth={1.75} aria-hidden />
            {t('c6.challenge.addRule')}
          </Button>
        </div>

        {showBuilder ? (
          <Callout label={t('c6.challenge.builderTitle')} tone="neutral">
            <div className="c6-rule-builder">
              <div className="c6-rule-builder__row">
                <label>
                  <span className="text-label muted">{t('c6.challenge.field.action')}</span>
                  <select className="input" value={newRule.action} onChange={(e) => setNewRule({ ...newRule, action: e.target.value as FirewallRule['action'] })}>
                    <option value="ALLOW">ALLOW</option>
                    <option value="DENY">DENY</option>
                  </select>
                </label>
                <label>
                  <span className="text-label muted">{t('c6.challenge.field.dir')}</span>
                  <select className="input" value={newRule.direction} onChange={(e) => setNewRule({ ...newRule, direction: e.target.value as FirewallRule['direction'] })}>
                    <option value="INBOUND">INBOUND</option>
                    <option value="OUTBOUND">OUTBOUND</option>
                    <option value="ANY">ANY</option>
                  </select>
                </label>
                <label>
                  <span className="text-label muted">{t('c6.challenge.field.source')}</span>
                  <input type="text" value={String(newRule.source)} onChange={(e) => setNewRule({ ...newRule, source: e.target.value })} />
                </label>
                <label>
                  <span className="text-label muted">{t('c6.challenge.field.dest')}</span>
                  <input type="text" value={String(newRule.destination)} onChange={(e) => setNewRule({ ...newRule, destination: e.target.value })} />
                </label>
                <label>
                  <span className="text-label muted">{t('c6.challenge.field.proto')}</span>
                  <select className="input" value={String(newRule.protocol)} onChange={(e) => setNewRule({ ...newRule, protocol: e.target.value as FirewallRule['protocol'] })}>
                    <option value="TCP">TCP</option>
                    <option value="UDP">UDP</option>
                    <option value="ANY">ANY</option>
                  </select>
                </label>
                <label>
                  <span className="text-label muted">{t('c6.challenge.field.port')}</span>
                  <input type="text" value={String(newRule.destinationPort)} onChange={(e) => setNewRule({ ...newRule, destinationPort: e.target.value === '' ? 'ANY' as const : Number(e.target.value) as number })} />
                </label>
                <label>
                  <span className="text-label muted">{t('c6.challenge.field.desc')}</span>
                  <input type="text" value={String(newRule.description)} onChange={(e) => setNewRule({ ...newRule, description: e.target.value })} />
                </label>
              </div>
              <div className="row">
                <Button onClick={addRule}>{t('c6.challenge.saveRule')}</Button>
              </div>
            </div>
          </Callout>
        ) : null}

        <div className="row" style={{ gap: 'var(--space-2)' }}>
          <Button onClick={handleRunTests}>
            {t('c6.challenge.runTestsBtn')}
          </Button>
          <Button onClick={handleCheckExposure} variant="secondary">
            {t('c6.challenge.checkExposureBtn')}
          </Button>
        </div>

        {testResults ? (
          <div className="c6-challenge__results">
            <span className="text-label">
              {t('c6.challenge.score', { score: testResults.filter((r) => r.passed).length, total: CHALLENGE_TESTS.length })}
            </span>
            {allPassed ? (
              <Status tone="accent" icon="check">
                {t('c6.challenge.allPassed')}
              </Status>
            ) : null}
            <div className="stack-2">
              {testResults.map((tr) => (
                <div key={tr.id} className="c6-challenge__result-row">
                  <span className={'tag' + (tr.passed ? ' tag--accent' : ' tag--neutral')}>
                    {tr.passed ? t('c6.challenge.pass') : t('c6.challenge.fail')}
                  </span>
                  <span className="muted">{tr.description}</span>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {exposureScore !== null ? (
          <Callout label={t('c6.challenge.exposureTitle')} tone="neutral">
            <p className="muted">{t('c6.challenge.exposureScore', { n: exposureScore })}</p>
            <span className="tag tag--neutral">{t('c6.mission.simLabel')}</span>
          </Callout>
        ) : null}

        <Hint visible={evaluated && !allPassed} label={t('c6.challenge.hintTitle')}>
          <p className="muted">{t('c6.challenge.hintBody')}</p>
        </Hint>

        {canContinue ? (
          <div className="row">
            <Button onClick={onComplete}>
              {t('c6.common.continue')}
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
            </Button>
          </div>
        ) : null}
      </div>
    </LabFrame>
  )
}
