import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { dictionaries } from './dictionaries'
import type { Dict, DictValue } from './dictionaries'

export type Lang = 'en' | 'de' | 'tr'

interface I18nValue {
  lang: Lang
  setLang: (l: Lang) => void
  t: (key: string, vars?: Record<string, string | number>) => string
}

const I18nContext = createContext<I18nValue | null>(null)

export const LANGS: Lang[] = ['en', 'de', 'tr']

const KEY = 'itsb-lang'

function getByPath(dict: Dict, path: string): string | null {
  let node: Dict | string = dict
  for (const part of path.split('.')) {
    if (typeof node === 'string') return null
    const next: DictValue = node[part]
    if (next === undefined) return null
    node = next
  }
  return typeof node === 'string' ? node : null
}

function fill(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template
  return template.replace(/\{(\w+)\}/g, (m, k: string) =>
    k in vars ? String(vars[k]) : m,
  )
}

function detect(): Lang {
  try {
    const stored = window.localStorage.getItem(KEY)
    if (stored === 'de' || stored === 'tr') return stored
  } catch { /* ignore */ }
  return 'en'
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(detect)

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      window.localStorage.setItem(KEY, lang)
    } catch {
      /* ignore */
    }
  }, [lang])

  const setLang = useCallback((l: Lang) => setLangState(l), [])

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => {
      const dict = dictionaries[lang]
      const value = getByPath(dict, key) ?? getByPath(dictionaries.en, key) ?? key
      return fill(value, vars)
    },
    [lang],
  )

  const value = useMemo<I18nValue>(() => ({ lang, setLang, t }), [lang, setLang, t])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider')
  return ctx
}