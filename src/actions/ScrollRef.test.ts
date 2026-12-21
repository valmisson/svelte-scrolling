import { get } from 'svelte/store'
import { afterEach, describe, expect, it, vi } from 'vitest'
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

  it('throws when the reference is only a hash', () => {
    expect(() => scrollRef(createTarget(0), '#')).toThrow(
      'scrollRef require a reference'
    )
    expect(get(elements)).toEqual([])
  })

  it('keeps backwards-compatible sanitized storage for ASCII references', () => {
    const node = createTarget(0)
    const ref = scrollRef(node, '#About-Us')

    try {
      expect(get(elements)).toContainEqual({ node, reference: 'aboutus' })
      expect(getElement(get(elements), 'about-us')).toBe(node)
      expect(getElement(get(elements), '#About-Us')).toBe(node)
    } finally {
      ref.destroy()
    }
  })

  it('registers non-ASCII-only references with or without a leading hash', () => {
    const nodeA = createTarget(0)
    const nodeB = createTarget(100)
    const refA = scrollRef(nodeA, '概要')

    try {
      expect(get(elements)).toContainEqual({ node: nodeA, reference: '概要' })
      expect(getElement(get(elements), '概要')).toBe(nodeA)
      expect(getElement(get(elements), '#概要')).toBe(nodeA)
    } finally {
      refA.destroy()
    }

    const refB = scrollRef(nodeB, '#概要')

    try {
      expect(get(elements)).toContainEqual({ node: nodeB, reference: '概要' })
      expect(getElement(get(elements), '概要')).toBe(nodeB)
      expect(getElement(get(elements), '#概要')).toBe(nodeB)
    } finally {
      refB.destroy()
    }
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

  it('updates the reference in the store', () => {
    const node = createTarget(0)
    const ref = scrollRef(node, 'section')

    try {
      ref.update('other')

      expect(get(elements)).toEqual([{ node, reference: 'other' }])
      expect(getElement(get(elements), 'section')).toBeNull()
      expect(getElement(get(elements), 'other')).toBe(node)

      ref.update('third')

      expect(get(elements)).toEqual([{ node, reference: 'third' }])
      expect(getElement(get(elements), 'other')).toBeNull()
      expect(getElement(get(elements), 'third')).toBe(node)
    } finally {
      ref.destroy()
    }
  })

  it('sanitizes ASCII references and preserves non-ASCII-only references on update', () => {
    const node = createTarget(0)
    const ref = scrollRef(node, 'section')

    try {
      ref.update('#About-Us')

      expect(get(elements)).toEqual([{ node, reference: 'aboutus' }])
      expect(getElement(get(elements), 'about-us')).toBe(node)
      expect(getElement(get(elements), '#About-Us')).toBe(node)

      ref.update('概要')

      expect(get(elements)).toEqual([{ node, reference: '概要' }])
      expect(getElement(get(elements), '概要')).toBe(node)
      expect(getElement(get(elements), '#概要')).toBe(node)

      ref.update('#詳細')

      expect(get(elements)).toEqual([{ node, reference: '詳細' }])
      expect(getElement(get(elements), '詳細')).toBe(node)
      expect(getElement(get(elements), '#詳細')).toBe(node)
    } finally {
      ref.destroy()
    }
  })

  it('does not notify store subscribers when the resolved reference is unchanged', () => {
    const node = createTarget(0)
    const ref = scrollRef(node, 'section')
    const subscriber = vi.fn()
    const unsubscribe = elements.subscribe(subscriber)

    try {
      subscriber.mockClear()

      ref.update('#Section')

      expect(subscriber).not.toHaveBeenCalled()
      expect(get(elements)).toEqual([{ node, reference: 'section' }])
    } finally {
      unsubscribe()
      ref.destroy()
    }
  })

  it('keeps other entries intact when updating one reference', () => {
    const nodeA = createTarget(0)
    const nodeB = createTarget(100)
    const refA = scrollRef(nodeA, 'sectiona')
    const refB = scrollRef(nodeB, 'sectionb')

    try {
      refA.update('updateda')

      expect(get(elements)).toEqual([
        { node: nodeA, reference: 'updateda' },
        { node: nodeB, reference: 'sectionb' }
      ])
      expect(getElement(get(elements), 'sectiona')).toBeNull()
      expect(getElement(get(elements), 'updateda')).toBe(nodeA)
      expect(getElement(get(elements), 'sectionb')).toBe(nodeB)
    } finally {
      refA.destroy()
      refB.destroy()
    }
  })

  it('updates only its own entry when two elements share a reference', () => {
    const nodeA = createTarget(0)
    const nodeB = createTarget(100)
    const refA = scrollRef(nodeA, 'section')
    const refB = scrollRef(nodeB, 'section')

    try {
      refA.update('other')

      expect(get(elements)).toEqual([
        { node: nodeA, reference: 'other' },
        { node: nodeB, reference: 'section' }
      ])
      expect(getElement(get(elements), 'other')).toBe(nodeA)
      expect(getElement(get(elements), 'section')).toBe(nodeB)
    } finally {
      refA.destroy()
      refB.destroy()
    }
  })

  it('throws on invalid updates without modifying the existing entry', () => {
    const node = createTarget(0)
    const ref = scrollRef(node, 'section')
    const subscriber = vi.fn()
    const unsubscribe = elements.subscribe(subscriber)

    try {
      subscriber.mockClear()

      expect(() => ref.update('')).toThrow('scrollRef require a reference')
      expect(() => ref.update('#')).toThrow('scrollRef require a reference')

      expect(subscriber).not.toHaveBeenCalled()
      expect(get(elements)).toEqual([{ node, reference: 'section' }])
      expect(getElement(get(elements), 'section')).toBe(node)
    } finally {
      unsubscribe()
      ref.destroy()
    }
  })

  it('removes only its updated entry when destroyed after update', () => {
    const nodeA = createTarget(0)
    const nodeB = createTarget(100)
    const refA = scrollRef(nodeA, 'sectiona')
    const refB = scrollRef(nodeB, 'sectionb')

    try {
      refA.update('updateda')
      refA.destroy()

      expect(get(elements)).toEqual([{ node: nodeB, reference: 'sectionb' }])
      expect(getElement(get(elements), 'updateda')).toBeNull()
      expect(getElement(get(elements), 'sectionb')).toBe(nodeB)
    } finally {
      refB.destroy()
    }
  })
})
