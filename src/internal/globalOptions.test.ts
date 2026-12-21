import { cubicInOut } from 'svelte/easing'
import { get } from 'svelte/store'
import { afterEach, describe, expect, it } from 'vitest'
import { globalOptions } from '#store/index'
import { linear, resetGlobalOptions } from '#test/helpers'
import setGlobalOptions, {
  getGlobalOptions,
  mergeGlobalOptions
} from './globalOptions.js'

describe('global options', () => {
  afterEach(() => {
    resetGlobalOptions()
  })

  it('has default options', () => {
    expect(getGlobalOptions()).toEqual({
      offset: 0,
      duration: 500,
      passive: false,
      easing: cubicInOut,
      onStart: expect.any(Function),
      onDone: expect.any(Function)
    })
  })

  it('merges options with the global options without changing them', () => {
    const merged = mergeGlobalOptions({ offset: 50 })

    expect(merged).toEqual({ ...getGlobalOptions(), offset: 50 })
    expect(getGlobalOptions().offset).toBe(0)
  })

  it('returns a copy of the global options when merging nothing', () => {
    const merged = mergeGlobalOptions()

    expect(merged).toEqual(getGlobalOptions())
    expect(merged).not.toBe(getGlobalOptions())
  })

  it('overrides the global options', () => {
    const options = {
      offset: -100,
      duration: 100,
      passive: true,
      easing: linear,
      onStart: () => {},
      onDone: () => {}
    }

    setGlobalOptions(options)

    expect(getGlobalOptions()).toEqual(options)
    expect(get(globalOptions)).toEqual(options)
    expect(mergeGlobalOptions()).toEqual(options)
  })

  it('accepts partial options', () => {
    setGlobalOptions({ duration: 100 })

    expect(getGlobalOptions().duration).toBe(100)
    expect(getGlobalOptions().offset).toBe(0)
  })

  it('ignores explicit undefined when merging', () => {
    const merged = mergeGlobalOptions({
      duration: undefined,
      offset: undefined
    })

    expect(merged).toEqual(getGlobalOptions())
  })

  it('ignores explicit undefined when overriding', () => {
    setGlobalOptions({ duration: 100 })
    setGlobalOptions({ duration: undefined, offset: undefined })

    expect(getGlobalOptions().duration).toBe(100)
    expect(getGlobalOptions().offset).toBe(0)
  })

  it('returns a copy of the global options', () => {
    const current = getGlobalOptions()

    expect(current).not.toBe(get(globalOptions))
    expect(current).not.toBe(getGlobalOptions())

    current.offset = 999

    expect(get(globalOptions).offset).toBe(0)
    expect(getGlobalOptions().offset).toBe(0)
  })

  it('updates the globalOptions store immutably', () => {
    const previous = get(globalOptions)

    setGlobalOptions({ duration: 100 })

    const next = get(globalOptions)

    expect(next).not.toBe(previous)
    expect(previous.duration).toBe(500)
    expect(next.duration).toBe(100)
    expect(next.offset).toBe(0)
  })

  it('stays in sync with direct globalOptions store updates', () => {
    globalOptions.set({
      ...get(globalOptions),
      duration: 250,
      offset: -50
    })

    expect(getGlobalOptions().duration).toBe(250)
    expect(getGlobalOptions().offset).toBe(-50)
    expect(mergeGlobalOptions({ offset: 20 }).duration).toBe(250)
    expect(mergeGlobalOptions({ offset: 20 }).offset).toBe(20)

    setGlobalOptions({ passive: true })

    expect(getGlobalOptions()).toEqual(
      expect.objectContaining({
        duration: 250,
        offset: -50,
        passive: true
      })
    )
    expect(get(globalOptions)).toEqual(
      expect.objectContaining({
        duration: 250,
        offset: -50,
        passive: true
      })
    )
  })
})
