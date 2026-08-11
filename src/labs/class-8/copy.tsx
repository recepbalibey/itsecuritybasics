import { useMemo } from 'react'
import { useI18n } from '../../i18n'
import { C8_LABS } from './data'

export function useClass8Copy() {
  const { t } = useI18n()
  return useMemo(() => {
    const labs = C8_LABS.map((lab, i) => ({ num: i + 1, key: lab.key, milestone: lab.milestone, title: t(`c8.labs.${lab.key}.title`), kicker: t('c8.labKicker', { num: String(i + 1).padStart(2, '0') }), short: t(`c8.labs.${lab.key}.short`), guidance: t(`c8.labs.${lab.key}.guidance`) }))
    return { labs }
  }, [t])
}