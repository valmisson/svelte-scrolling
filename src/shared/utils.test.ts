import { afterEach, describe, expect, it } from 'vitest'
import { createPage, createTarget, resetPage } from '#test/helpers'
import { getElement, getPosition, sanitize } from './utils'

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
})
