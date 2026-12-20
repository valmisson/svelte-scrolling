import { afterEach, describe, expect, it } from 'vitest'
import {
  createNestedTarget,
  createPage,
  createTarget,
  resetPage
} from '#test/helpers'
import { getElement, getPosition, sanitize } from './utils.js'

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
