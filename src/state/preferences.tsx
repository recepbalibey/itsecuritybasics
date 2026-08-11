import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { AccentId } from '../data/accents'

export type Theme = 'dark' | 'light'

export type { AccentId }

export interface FontStep {
  label: string
  scale: number
}

export const FONT_STEPS: FontStep[] = [
  { label: 'A-', scale: 0.92 },
  { label: 'A', scale: 1 },
  { label: 'A+', scale: 1.1 },
  { label: 'A++', scale: 1.22 },
]

const PREF_KEY = 'itsb-preferences'

interface StoredPrefs {
  theme?: Theme
  fontStep?: number
  accent?: AccentId
}

interface PreferencesValue {
  theme: Theme
  setTheme: (t: Theme) => void
  toggleTheme: () => void
  fontStep: number
  setFontStep: (s: number) => void
  fontScale: number
  accent: AccentId
  setAccent: (a: AccentId) => void
}

const PreferencesContext = createContext<PreferencesValue | null>(null)

function load(): StoredPrefs {
  try {
    const raw = window.localStorage.getItem(PREF_KEY)
    if (!raw) return {}
    return JSON.parse(raw) as StoredPrefs
  } catch {
    return {}
  }
}

function schemePrefersLight() {
  try {
    return window.matchMedia('(prefers-color-scheme: light)').matches
  } catch {
    return false
  }
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const stored = useMemo(load, [])
  const [theme, setThemeState] = useState<Theme>(() => stored.theme ?? (schemePrefersLight() ? 'light' : 'dark'))
  const [fontStep, setFontStepState] = useState<number>(() => {
    const s = stored.fontStep
    return typeof s === 'number' && s >= 0 && s < FONT_STEPS.length ? s : 1
  })
  const [accent, setAccentState] = useState<AccentId>(() => stored.accent ?? 'amber')

  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = theme
    root.dataset.accent = accent
    root.style.setProperty('--font-scale', String(FONT_STEPS[fontStep].scale))
    try {
      window.localStorage.setItem(PREF_KEY, JSON.stringify({ theme, fontStep, accent }))
    } catch {
      /* ignore */
    }
  }, [theme, fontStep, accent])

  const setTheme = useCallback((t: Theme) => setThemeState(t), [])
  const toggleTheme = useCallback(() => setThemeState((p) => (p === 'dark' ? 'light' : 'dark')), [])
  const setFontStep = useCallback((s: number) => setFontStepState(s), [])
  const setAccent = useCallback((a: AccentId) => setAccentState(a), [])

  const value = useMemo<PreferencesValue>(
    () => ({ theme, setTheme, toggleTheme, fontStep, setFontStep, fontScale: FONT_STEPS[fontStep].scale, accent, setAccent }),
    [theme, setTheme, toggleTheme, fontStep, setFontStep, accent, setAccent],
  )

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
}

export function usePreferences(): PreferencesValue {
  const ctx = useContext(PreferencesContext)
  if (!ctx) throw new Error('usePreferences must be used inside PreferencesProvider')
  return ctx
}