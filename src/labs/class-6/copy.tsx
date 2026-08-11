import { useMemo } from 'react'
import { useI18n } from '../../i18n'
import { C6_LABS } from './data'

export function useClass6Copy() {
  const { t } = useI18n()
  return useMemo(() => {
    const labs = C6_LABS.map((lab, i) => ({
      num: i + 1, key: lab.key, milestone: lab.milestone,
      title: t(`c6.labs.${lab.key}.title`),
      kicker: t('c6.labKicker', { num: String(i + 1).padStart(2, '0') }),
      short: t(`c6.labs.${lab.key}.short`),
      guidance: t(`c6.labs.${lab.key}.guidance`),
    }))
    return { labs }
  }, [t])
}