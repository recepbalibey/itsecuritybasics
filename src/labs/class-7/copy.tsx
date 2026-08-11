import { useMemo } from 'react'
import { useI18n } from '../../i18n'
import { C7_LABS } from './data'
export function useClass7Copy() {
  const { t } = useI18n()
  return useMemo(() => {
    const labs = C7_LABS.map((lab, i) => ({ num: i + 1, key: lab.key, milestone: lab.milestone, title: t(`c7.labs.${lab.key}.title`), kicker: t('c7.labKicker', { num: String(i + 1).padStart(2, '0') }), short: t(`c7.labs.${lab.key}.short`), guidance: t(`c7.labs.${lab.key}.guidance`) }))
    return { labs }
  }, [t])
}