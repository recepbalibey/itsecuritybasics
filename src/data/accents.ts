export type AccentId = 'amber' | 'teal' | 'blue' | 'violet' | 'rose' | 'green'

export interface AccentPreset {
  id: AccentId
  color: string
}

export const ACCENTS: AccentPreset[] = [
  { id: 'amber', color: '#d6a05c' },
  { id: 'teal', color: '#3f9d8b' },
  { id: 'blue', color: '#4f8fce' },
  { id: 'violet', color: '#a98fe0' },
  { id: 'rose', color: '#d97f6e' },
  { id: 'green', color: '#6f9c53' },
]