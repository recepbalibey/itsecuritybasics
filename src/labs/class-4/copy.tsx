import { useMemo } from 'react'
import { useI18n } from '../../i18n'
import { C4_LABS } from './data'

export function useClass4Copy() {
  const { t } = useI18n()

  return useMemo(() => {
    const labs = C4_LABS.map((lab, i) => {
      const prefix = `c4.labs.${lab.key}`
      return {
        num: i + 1,
        key: lab.key,
        milestone: lab.milestone,
        title: t(`${prefix}.title`),
        kicker: t('c4.labKicker', { num: String(i + 1).padStart(2, '0') }),
        short: t(`${prefix}.short`),
        guidance: t(`${prefix}.guidance`),
      }
    })

    return { labs }
  }, [t])
}