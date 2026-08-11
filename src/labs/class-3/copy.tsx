import { useMemo } from 'react'
import { useI18n } from '../../i18n'
import { C3_LABS } from './data'

export function useClass3Copy() {
  const { t } = useI18n()

  return useMemo(() => {
    const labs = C3_LABS.map((lab, i) => {
      const prefix = `c3.labs.${lab.key}`
      return {
        num: i + 1,
        key: lab.key,
        milestone: lab.milestone,
        title: t(`${prefix}.title`),
        kicker: t('c3.labKicker', { num: String(i + 1).padStart(2, '0') }),
        short: t(`${prefix}.short`),
        guidance: t(`${prefix}.guidance`),
      }
    })

    return { labs }
  }, [t])
}