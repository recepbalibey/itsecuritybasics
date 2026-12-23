import { describe, expect, it } from 'vitest'
import { dictionaries } from './dictionaries'

const text = (value: unknown): string =>
  typeof value === 'string' ? value : value && typeof value === 'object' ? Object.values(value).map(text).join('\n') : ''

// Common words that are only correct with their special letters. Text typed without them slipped in before.
const WRONG = {
  de: /\b(fur|uber|konnen|fugen|zuruck\w*|prufen|prufung\w*|schlussel\w*|verschlussel\w*|integritat|identitat|fahigkeit\w*|ubersicht|wahlen)\b/gi,
  tr: /(?<![\p{L}])([Ii]cin|[Dd]egil|[Gg]uvenli\p{L}*|[Ss]inif\p{L}*|[Cc]alis\p{L}*|[Oo]nemli|[Gg]orev\p{L}*|[Aa]raclar\p{L}*|[Dd]ogru|[Yy]anlis|[Ss]ecin|[Oo]gren\p{L}*)(?![\p{L}])/gu,
} as const

describe.each(['de', 'tr'] as const)('special letters (%s)', (lang) => {
  it('has no words typed without their special letters', () => {
    expect([...new Set(text(dictionaries[lang]).match(WRONG[lang]) ?? [])]).toEqual([])
  })
  it('has no letters from another alphabet', () => {
    expect(text(dictionaries[lang]).match(/[ðþýŜ\uFFFD]/gi) ?? []).toEqual([])
  })
})
