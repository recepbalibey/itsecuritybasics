import { describe, expect, it } from 'vitest'
import { CLASSES } from '../data/classes'
import { dictionaries } from '../i18n/dictionaries'
import type { Dict } from '../i18n/dictionaries'

const FIELDS = ['eyebrow', 'lead', 'p1', 'p2', 'meta', 'simulated']

// Class 1 uses the general overview text. Without an entry, any other class would show it too.
describe.each(['en', 'de', 'tr'] as const)('class introductions (%s)', (lang) => {
  const classes = (dictionaries[lang].pages as Dict).classes as Dict
  const entries = classes.entry as Dict
  const ids = CLASSES.filter((c) => c.id !== 1).map((c) => c.id)

  it.each(ids)('class %i has a complete introduction', (id) => {
    const entry = entries[`c${id}`] as Dict
    for (const field of FIELDS) expect(entry?.[field], field).toBeTruthy()
  })

  it('gives every class its own text', () => {
    for (const field of ['lead', 'p1', 'p2']) {
      const texts = ids.map((id) => (entries[`c${id}`] as Dict)[field])
      expect(new Set(texts).size).toBe(ids.length)
    }
  })
})
