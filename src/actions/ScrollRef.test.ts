import { get } from 'svelte/store'
import { afterEach, describe, expect, it } from 'vitest'
import { getElement } from '#shared/utils'
import { elements } from '#store/index'
import { createTarget, resetPage } from '#test/helpers'
import scrollRef from './ScrollRef.js'

describe('scrollRef', () => {
  afterEach(() => {
    resetPage()
  })

  it('throws without a reference', () => {
    expect(() => scrollRef(createTarget(0), '')).toThrow(
      'scrollRef require a reference'
    )
  })

  it('registers the element with its reference', () => {
    const node = createTarget(0)
    const ref = scrollRef(node, 'section')

    expect(get(elements)).toContainEqual({ node, reference: 'section' })
    expect(getElement(get(elements), 'section')).toBe(node)

    ref.destroy()
  })

  it('removes the reference when destroyed', () => {
    const ref = scrollRef(createTarget(0), 'section')

    ref.destroy()

    expect(getElement(get(elements), 'section')).toBeNull()
  })

  it('keeps other references when one is destroyed', () => {
    const nodeA = createTarget(0)
    const nodeB = createTarget(100)
    const refA = scrollRef(nodeA, 'sectiona')
    const refB = scrollRef(nodeB, 'sectionb')

    try {
      refA.destroy()

      expect(get(elements)).toEqual([{ node: nodeB, reference: 'sectionb' }])
      expect(getElement(get(elements), 'sectiona')).toBeNull()
      expect(getElement(get(elements), 'sectionb')).toBe(nodeB)
    } finally {
      refB.destroy()
    }
  })

  it('removes only its own entry when two elements share a reference', () => {
    const nodeA = createTarget(0)
    const nodeB = createTarget(100)
    const refA = scrollRef(nodeA, 'section')
    const refB = scrollRef(nodeB, 'section')

    try {
      refA.destroy()

      expect(get(elements)).toEqual([{ node: nodeB, reference: 'section' }])
      expect(getElement(get(elements), 'section')).toBe(nodeB)
    } finally {
      refB.destroy()
    }
  })

  it('does not remove other references when destroy is called twice', () => {
    const nodeA = createTarget(0)
    const nodeB = createTarget(100)
    const refA = scrollRef(nodeA, 'sectiona')
    const refB = scrollRef(nodeB, 'sectionb')

    try {
      refA.destroy()
      refA.destroy()

      expect(get(elements)).toEqual([{ node: nodeB, reference: 'sectionb' }])
    } finally {
      refB.destroy()
    }
  })
})
