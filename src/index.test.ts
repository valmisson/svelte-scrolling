import { describe, expect, expectTypeOf, it } from 'vitest'
import type {
  Coord as OptionsCoord,
  GlobalOptions as OptionsGlobalOptions,
  HooksOptions as OptionsHooksOptions,
  ScrollToOptions as OptionsScrollToOptions
} from '#types/options'
import type {
  Coord,
  GlobalOptions,
  HooksOptions,
  ScrollToOptions
} from './index.js'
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

  it('exports the public TypeScript types', () => {
    expectTypeOf<Coord>().toEqualTypeOf<OptionsCoord>()
    expectTypeOf<GlobalOptions>().toEqualTypeOf<OptionsGlobalOptions>()
    expectTypeOf<HooksOptions>().toEqualTypeOf<OptionsHooksOptions>()
    expectTypeOf<ScrollToOptions>().toEqualTypeOf<OptionsScrollToOptions>()
  })
})
