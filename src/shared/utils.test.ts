import { afterEach, describe, expect, it } from 'vitest'
import { createPage, createTarget, resetPage } from '../../test/helpers'
import { getElement, getPosition, sanitize } from './utils'

describe('sanitize', () => {
  it('removes the leading hash', () => {
    expect(sanitize('#section')).toBe('section')
  })

  it('keeps lowercase letters and digits', () => {
    expect(sanitize('section1')).toBe('section1')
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
