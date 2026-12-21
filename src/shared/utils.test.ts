import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  createNestedTarget,
  createPage,
  createTarget,
  resetPage
} from '#test/helpers'
import {
  assignDefined,
  getElement,
  getPosition,
  normalizeReference,
  sanitize
} from './utils.js'

describe('sanitize', () => {
  it('removes the leading hash', () => {
    expect(sanitize('#section')).toBe('section')
  })

  it('keeps lowercase letters and digits', () => {
    expect(sanitize('section1')).toBe('section1')
  })

  it('keeps the legacy sanitization for scrollRef matching', () => {
    expect(sanitize('#about-us')).toBe('aboutus')
    expect(sanitize('section_1')).toBe('section1')
    expect(sanitize('AboutUs')).toBe('aboutus')
    expect(sanitize('seção')).toBe('seo')
  })
})

describe('normalizeReference', () => {
  it('removes a single leading hash', () => {
    expect(normalizeReference('#section')).toBe('section')
    expect(normalizeReference('#about-us')).toBe('about-us')
    expect(normalizeReference('#概要')).toBe('概要')
  })

  it('leaves references without a leading hash unchanged', () => {
    expect(normalizeReference('section')).toBe('section')
    expect(normalizeReference('about-us')).toBe('about-us')
    expect(normalizeReference('section_1')).toBe('section_1')
    expect(normalizeReference('AboutUs')).toBe('AboutUs')
    expect(normalizeReference('seção')).toBe('seção')
    expect(normalizeReference('概要')).toBe('概要')
  })

  it('keeps hash characters that are not the leading hash', () => {
    expect(normalizeReference('##section')).toBe('#section')
    expect(normalizeReference('a#b')).toBe('a#b')
  })

  it('returns an empty string for empty and hash-only inputs', () => {
    expect(normalizeReference('')).toBe('')
    expect(normalizeReference('#')).toBe('')
  })
})

describe('getElement', () => {
  afterEach(() => {
    resetPage()
  })

  it('returns the node of a registered reference', () => {
    const node = createTarget(0)

    expect(getElement([{ node, reference: 'section' }], 'section')).toBe(node)
  })

  it('prefers a registered reference over an element id', () => {
    const node = createTarget(0)
    createTarget(0, 0, 'section')

    expect(getElement([{ node, reference: 'section' }], 'section')).toBe(node)
  })

  it('falls back to the element with the reference as id', () => {
    const element = createTarget(0, 0, 'section')

    expect(getElement([], 'section')).toBe(element)
  })

  it('finds ids containing valid HTML id characters', () => {
    const cases = [
      { reference: 'about-us', id: 'about-us' },
      { reference: 'section_1', id: 'section_1' },
      { reference: 'AboutUs', id: 'AboutUs' },
      { reference: 'seção', id: 'seção' },
      { reference: '概要', id: '概要' },
      { reference: '#概要', id: '概要' },
      { reference: '#about-us', id: 'about-us' }
    ]

    for (const { reference, id } of cases) {
      const element = createTarget(0, 0, id)

      expect(getElement([], reference)).toBe(element)

      resetPage()
    }
  })

  it('matches a registered sanitized reference from a raw or hashed input', () => {
    const node = createTarget(0)
    const elements = [{ node, reference: 'aboutus' }]

    expect(getElement(elements, 'about-us')).toBe(node)
    expect(getElement(elements, '#AboutUs')).toBe(node)
  })

  it('falls back to the sanitized id after the raw id misses', () => {
    const element = createTarget(0, 0, 'aboutus')

    expect(getElement([], 'about-us')).toBe(element)
  })

  it('does not match an empty registry entry or perform an empty id lookup when sanitized reference is empty', () => {
    const node = createTarget(0)
    const getElementById = vi.spyOn(document, 'getElementById')

    expect(getElement([{ node, reference: '' }], '概要')).toBeNull()
    expect(getElementById).toHaveBeenCalledTimes(1)
    expect(getElementById).toHaveBeenCalledWith('概要')
  })

  it('matches a registered non-ASCII-only reference and prefers it over an element id', () => {
    const node = createTarget(0)
    createTarget(0, 0, '概要')

    expect(getElement([{ node, reference: '概要' }], '概要')).toBe(node)
    expect(getElement([{ node, reference: '概要' }], '#概要')).toBe(node)
  })

  it('does not repeat getElementById when raw and sanitized references match', () => {
    const getElementById = vi.spyOn(document, 'getElementById')

    expect(getElement([], 'missing')).toBeNull()
    expect(getElementById).toHaveBeenCalledTimes(1)
    expect(getElementById).toHaveBeenCalledWith('missing')
  })

  it('returns null without calling getElementById for empty or hash-only references', () => {
    const getElementById = vi.spyOn(document, 'getElementById')

    expect(getElement([], '')).toBeNull()
    expect(getElement([], '#')).toBeNull()
    expect(getElementById).not.toHaveBeenCalled()
  })

  it('returns null when nothing matches', () => {
    expect(getElement([], 'section')).toBeNull()
  })
})

describe('getPosition', () => {
  afterEach(() => {
    resetPage()
  })

  it('returns the position of the element', () => {
    createPage()

    expect(getPosition(createTarget(300, 200))).toEqual({ x: 200, y: 300 })
  })

  it('returns the position of the element when already scrolled', () => {
    createPage()

    const target = createTarget(300, 200)
    window.scroll(100, 150)

    expect(getPosition(target)).toEqual({ x: 200, y: 300 })
  })

  it('returns the document position for an element inside a positioned container', () => {
    createPage()

    const target = createNestedTarget(1000, 200, 50, 40)

    expect(getPosition(target)).toEqual({ x: 240, y: 1050 })
  })

  it('returns the document position for a nested element when already scrolled', () => {
    createPage()

    const target = createNestedTarget(1000, 200, 50, 40)
    window.scroll(100, 400)

    expect(getPosition(target)).toEqual({ x: 240, y: 1050 })
  })
})

describe('assignDefined', () => {
  it('returns target unchanged when source is omitted or undefined', () => {
    const target = { a: 1, b: 'keep' }

    expect(assignDefined(target)).toBe(target)
    expect(assignDefined(target, undefined)).toBe(target)
    expect(target).toEqual({ a: 1, b: 'keep' })
  })

  it('copies defined properties onto target in place and keeps unspecified keys', () => {
    const target = { a: 1, b: 2, c: 3 }
    const result = assignDefined(target, { b: 20 })

    expect(result).toBe(target)
    expect(target).toEqual({ a: 1, b: 20, c: 3 })
  })

  it('skips keys whose value is undefined without overwriting existing values', () => {
    const target = { a: 1, b: 'keep' }

    assignDefined(target, { a: undefined, b: undefined })

    expect(target).toEqual({ a: 1, b: 'keep' })
  })

  it('copies falsy defined values', () => {
    const target: {
      count: number
      enabled: boolean
      label: string
      value: string | null
    } = {
      count: 10,
      enabled: true,
      label: 'initial',
      value: 'present'
    }

    assignDefined(target, {
      count: 0,
      enabled: false,
      label: '',
      value: null
    })

    expect(target).toEqual({
      count: 0,
      enabled: false,
      label: '',
      value: null
    })
  })

  it('ignores inherited prototype properties', () => {
    const target = { a: 1, b: 2 }
    const source = Object.create({ a: 99 }) as Partial<{
      a: number
      b: number
    }>
    source.b = 20

    assignDefined(target, source)

    expect(target).toEqual({ a: 1, b: 20 })
  })
})
