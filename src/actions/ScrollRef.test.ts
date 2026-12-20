import { get } from 'svelte/store'
import { afterEach, describe, expect, it } from 'vitest'
import { createTarget, resetPage } from '../../test/helpers'
import { getElement } from '../shared/utils'
import { elements } from '../store'
import scrollRef from './ScrollRef'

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
})
