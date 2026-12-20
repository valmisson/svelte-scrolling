import { describe, expect, it } from 'vitest'
import * as api from './index.js'

describe('public API', () => {
  it('exports the actions and functions', () => {
    expect(Object.keys(api).sort()).toEqual([
      'scrollBottom',
      'scrollElement',
      'scrollLeft',
      'scrollPosition',
      'scrollRef',
      'scrollRight',
      'scrollTo',
      'scrollTop',
      'setGlobalOptions'
    ])

    for (const value of Object.values(api)) {
      expect(value).toBeTypeOf('function')
    }
  })
})
