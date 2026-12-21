import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import scrollRef from '#actions/ScrollRef'
import setGlobalOptions, { getGlobalOptions } from '#internal/globalOptions'
import {
  createNestedTarget,
  createPage,
  createTarget,
  maxScroll,
  resetGlobalOptions,
  resetPage,
  runAnimation,
  useFakeClock
} from '#test/helpers'
import {
  scrollBottom,
  scrollElement,
  scrollLeft,
  scrollPosition,
  scrollRight,
  scrollTop
} from './scrolling.js'

// Runs a scroll function until its animation ends.
const finish = async (scroll: Promise<void>): Promise<void> => {
  await runAnimation()
  await scroll
}

beforeEach(() => {
  createPage()
  useFakeClock()
})

afterEach(() => {
  vi.useRealTimers()
  resetGlobalOptions()
  resetPage()
})

describe('scrollPosition', () => {
  it('scrolls vertically to a number', async () => {
    await finish(scrollPosition(1000, { duration: 100 }))

    expect(window.scrollX).toBe(0)
    expect(window.scrollY).toBe(1000)
  })

  it('scrolls to zero', async () => {
    window.scroll(0, 1000)

    await finish(scrollPosition(0, { duration: 100 }))

    expect(window.scrollX).toBe(0)
    expect(window.scrollY).toBe(0)
  })

  it('scrolls to coordinates', async () => {
    await finish(scrollPosition({ x: 300, y: 1000 }, { duration: 100 }))

    expect(window.scrollX).toBe(300)
    expect(window.scrollY).toBe(1000)
  })

  it('scrolls accurately when CSS scroll-behavior is smooth', async () => {
    document.documentElement.style.scrollBehavior = 'smooth'

    await finish(scrollPosition(1000, { duration: 100 }))

    expect(window.scrollX).toBe(0)
    expect(window.scrollY).toBe(1000)
  })

  it('applies the offset', async () => {
    await finish(scrollPosition(1000, { duration: 100, offset: -100 }))

    expect(window.scrollY).toBe(900)
  })

  it('applies the offset only vertically for numeric positions', async () => {
    const onStart = vi.fn()
    const onDone = vi.fn()
    const hookOptions = {
      offset: 50,
      duration: 100,
      endPosition: { x: 0, y: 1000 }
    }

    await finish(
      scrollPosition(1000, { duration: 100, offset: 50, onStart, onDone })
    )

    expect(window.scrollX).toBe(0)
    expect(window.scrollY).toBe(1050)
    expect(onStart).toHaveBeenCalledExactlyOnceWith(hookOptions)
    expect(onDone).toHaveBeenCalledExactlyOnceWith(hookOptions)
  })

  it('applies the global offset only vertically for numeric positions', async () => {
    setGlobalOptions({
      ...getGlobalOptions(),
      duration: 100,
      offset: 50
    })

    await finish(scrollPosition(1000))

    expect(window.scrollX).toBe(0)
    expect(window.scrollY).toBe(1050)
  })

  it('applies the offset to both axes for coordinate positions', async () => {
    await finish(
      scrollPosition({ x: 300, y: 1000 }, { duration: 100, offset: 50 })
    )

    expect(window.scrollX).toBe(350)
    expect(window.scrollY).toBe(1050)
  })

  it('calls onStart before and onDone after the animation', async () => {
    const onStart = vi.fn()
    const onDone = vi.fn()
    const hookOptions = {
      offset: 0,
      duration: 100,
      endPosition: { x: 300, y: 1000 }
    }

    const scroll = scrollPosition(
      { x: 300, y: 1000 },
      { duration: 100, onStart, onDone }
    )

    expect(onStart).toHaveBeenCalledExactlyOnceWith(hookOptions)
    expect(onDone).not.toHaveBeenCalled()

    await finish(scroll)

    expect(onDone).toHaveBeenCalledExactlyOnceWith(hookOptions)
  })

  it('uses the global options', async () => {
    const onDone = vi.fn()

    setGlobalOptions({
      ...getGlobalOptions(),
      duration: 100,
      offset: -100,
      onDone
    })

    await finish(scrollPosition(1000))

    expect(window.scrollY).toBe(900)
    expect(onDone).toHaveBeenCalledWith(
      expect.objectContaining({ duration: 100, offset: -100 })
    )
  })

  it('ignores explicit undefined options', async () => {
    const onDone = vi.fn()

    setGlobalOptions({
      ...getGlobalOptions(),
      duration: 100,
      offset: -100,
      onDone
    })

    await finish(
      scrollPosition(1000, {
        duration: undefined,
        offset: undefined,
        easing: undefined,
        passive: undefined,
        onStart: undefined,
        onDone: undefined
      })
    )

    expect(window.scrollY).toBe(900)
    expect(onDone).toHaveBeenCalledWith(
      expect.objectContaining({ duration: 100, offset: -100 })
    )
  })

  it('throws for invalid positions', async () => {
    for (const position of [
      undefined,
      null,
      Number.NaN,
      Number.POSITIVE_INFINITY,
      Number.NEGATIVE_INFINITY,
      'invalid',
      { x: Number.NaN, y: 100 },
      { x: Number.POSITIVE_INFINITY, y: 100 },
      { x: Number.NEGATIVE_INFINITY, y: 100 },
      { x: 0, y: Number.NaN },
      { x: 0, y: Number.POSITIVE_INFINITY },
      { x: 0, y: Number.NEGATIVE_INFINITY }
    ]) {
      await expect(
        scrollPosition(position as unknown as number)
      ).rejects.toThrow('scrollPosition require a position value valid')
    }
  })

  it('resolves without calling onDone when interrupted by wheel', async () => {
    const onStart = vi.fn()
    const onDone = vi.fn()

    const scroll = scrollPosition(1000, { duration: 500, onStart, onDone })

    vi.advanceTimersToNextFrame()

    const scrollSpy = vi.spyOn(window, 'scroll')

    window.dispatchEvent(new WheelEvent('wheel'))

    await scroll
    await runAnimation()

    expect(scrollSpy).not.toHaveBeenCalled()
    expect(onStart).toHaveBeenCalledTimes(1)
    expect(onDone).not.toHaveBeenCalled()
    expect(window.scrollY).toBeLessThan(1000)
  })

  it('resolves without calling onDone when interrupted by touchstart', async () => {
    const onStart = vi.fn()
    const onDone = vi.fn()

    const scroll = scrollPosition(1000, { duration: 500, onStart, onDone })

    vi.advanceTimersToNextFrame()

    const scrollSpy = vi.spyOn(window, 'scroll')

    window.dispatchEvent(new Event('touchstart'))

    await scroll
    await runAnimation()

    expect(scrollSpy).not.toHaveBeenCalled()
    expect(onStart).toHaveBeenCalledTimes(1)
    expect(onDone).not.toHaveBeenCalled()
    expect(window.scrollY).toBeLessThan(1000)
  })

  it('cancels an in-progress scroll when a new scroll starts', async () => {
    const firstOnStart = vi.fn()
    const firstOnDone = vi.fn()
    const secondOnStart = vi.fn()
    const secondOnDone = vi.fn()

    const first = scrollPosition(2000, {
      duration: 500,
      onStart: firstOnStart,
      onDone: firstOnDone
    })

    vi.advanceTimersByTime(100)

    const second = scrollPosition(500, {
      duration: 100,
      onStart: secondOnStart,
      onDone: secondOnDone
    })

    await runAnimation()
    await Promise.all([first, second])

    expect(window.scrollY).toBe(500)
    expect(firstOnStart).toHaveBeenCalledTimes(1)
    expect(firstOnDone).not.toHaveBeenCalled()
    expect(secondOnStart).toHaveBeenCalledTimes(1)
    expect(secondOnDone).toHaveBeenCalledTimes(1)
  })
})

describe('scrollElement', () => {
  it('scrolls to an element registered with scrollRef', async () => {
    const ref = scrollRef(createTarget(1200, 300), 'section')

    await finish(scrollElement('section', { duration: 100 }))

    expect(window.scrollX).toBe(300)
    expect(window.scrollY).toBe(1200)

    ref.destroy()
  })

  it('scrolls to a non-ASCII-only scrollRef reference with or without a leading hash', async () => {
    const ref = scrollRef(createTarget(1200, 300), '概要')

    try {
      await finish(scrollElement('概要', { duration: 100 }))

      expect(window.scrollX).toBe(300)
      expect(window.scrollY).toBe(1200)

      window.scroll(0, 0)

      await finish(scrollElement('#概要', { duration: 100 }))

      expect(window.scrollX).toBe(300)
      expect(window.scrollY).toBe(1200)
    } finally {
      ref.destroy()
    }
  })

  it('scrolls to a hash-prefixed non-ASCII-only scrollRef reference', async () => {
    const ref = scrollRef(createTarget(1200, 300), '#概要')

    try {
      await finish(scrollElement('概要', { duration: 100 }))

      expect(window.scrollX).toBe(300)
      expect(window.scrollY).toBe(1200)
    } finally {
      ref.destroy()
    }
  })

  it('scrolls to a remaining reference after another scrollRef is destroyed', async () => {
    const refA = scrollRef(createTarget(600, 0), 'sectiona')
    const refB = scrollRef(createTarget(1200, 300), 'sectionb')

    try {
      refA.destroy()

      await finish(scrollElement('sectionb', { duration: 100 }))

      expect(window.scrollX).toBe(300)
      expect(window.scrollY).toBe(1200)
    } finally {
      refB.destroy()
    }
  })

  it('scrolls to an element by id', async () => {
    createTarget(1200, 0, 'section')

    await finish(scrollElement('section', { duration: 100 }))

    expect(window.scrollY).toBe(1200)
  })

  it('scrolls to an element by a raw id with valid id characters', async () => {
    createTarget(1200, 0, 'about-us')

    await finish(scrollElement('#about-us', { duration: 100 }))

    expect(window.scrollY).toBe(1200)
  })

  it('scrolls to an element inside a positioned container', async () => {
    createNestedTarget(1200, 300, 50, 40, 'nested')

    await finish(scrollElement('nested', { duration: 100 }))

    expect(window.scrollX).toBe(340)
    expect(window.scrollY).toBe(1250)
  })

  it('scrolls to an element inside a positioned container when already scrolled', async () => {
    window.scroll(100, 400)
    createNestedTarget(1200, 300, 50, 40, 'nested')

    await finish(scrollElement('nested', { duration: 100 }))

    expect(window.scrollX).toBe(340)
    expect(window.scrollY).toBe(1250)
  })

  it('passes the options to the animation', async () => {
    const onDone = vi.fn()

    createTarget(1200, 0, 'section')

    await finish(
      scrollElement('section', { duration: 100, offset: -100, onDone })
    )

    expect(window.scrollY).toBe(1100)
    expect(onDone).toHaveBeenCalledWith(
      expect.objectContaining({
        offset: -100,
        duration: 100,
        endPosition: { x: 0, y: 1200 }
      })
    )
  })

  it('passes the element to onStart and onDone', async () => {
    const onStart = vi.fn()
    const onDone = vi.fn()
    const element = createTarget(1200, 0, 'section')

    await finish(scrollElement('section', { duration: 100, onStart, onDone }))

    const hookOptions = {
      element,
      offset: 0,
      duration: 100,
      endPosition: { x: 0, y: 1200 }
    }

    expect(onStart).toHaveBeenCalledExactlyOnceWith(hookOptions)
    expect(onDone).toHaveBeenCalledExactlyOnceWith(hookOptions)
  })

  it('throws when the reference is not found', async () => {
    await expect(scrollElement('missing')).rejects.toThrow(
      "Element reference 'missing' not found"
    )
  })

  it('throws without a valid reference', async () => {
    await expect(scrollElement('')).rejects.toThrow(
      'scrollElement require a reference valid'
    )
    await expect(scrollElement('#')).rejects.toThrow(
      'scrollElement require a reference valid'
    )
    await expect(scrollElement(1 as unknown as string)).rejects.toThrow(
      'scrollElement require a reference valid'
    )
  })

  it('resolves without calling onDone when interrupted by wheel', async () => {
    createTarget(1200, 0, 'section')
    const onStart = vi.fn()
    const onDone = vi.fn()

    const scroll = scrollElement('section', { duration: 500, onStart, onDone })

    vi.advanceTimersToNextFrame()
    window.dispatchEvent(new WheelEvent('wheel'))

    await scroll
    await runAnimation()

    expect(onStart).toHaveBeenCalledTimes(1)
    expect(onDone).not.toHaveBeenCalled()
    expect(window.scrollY).toBeLessThan(1200)
  })

  it('resolves without calling onDone when interrupted by touchstart', async () => {
    createTarget(1200, 0, 'section')
    const onStart = vi.fn()
    const onDone = vi.fn()

    const scroll = scrollElement('section', { duration: 500, onStart, onDone })

    vi.advanceTimersToNextFrame()
    window.dispatchEvent(new Event('touchstart'))

    await scroll
    await runAnimation()

    expect(onStart).toHaveBeenCalledTimes(1)
    expect(onDone).not.toHaveBeenCalled()
    expect(window.scrollY).toBeLessThan(1200)
  })
})

describe('scrollTop', () => {
  it('scrolls to the top of the page', async () => {
    window.scroll(0, 1000)

    await finish(scrollTop({ duration: 100 }))

    expect(window.scrollY).toBe(0)
  })

  it('preserves horizontal scroll position', async () => {
    window.scroll(1000, 1500)

    const onStart = vi.fn()
    const onDone = vi.fn()
    const hookOptions = {
      offset: 0,
      duration: 100,
      endPosition: { x: 1000, y: 0 }
    }

    await finish(scrollTop({ duration: 100, onStart, onDone }))

    expect(window.scrollX).toBe(1000)
    expect(window.scrollY).toBe(0)
    expect(onStart).toHaveBeenCalledExactlyOnceWith(hookOptions)
    expect(onDone).toHaveBeenCalledExactlyOnceWith(hookOptions)
  })

  it('applies offset only vertically and preserves horizontal scroll position', async () => {
    window.scroll(1000, 1500)

    const onStart = vi.fn()
    const onDone = vi.fn()
    const hookOptions = {
      offset: 50,
      duration: 100,
      endPosition: { x: 1000, y: 0 }
    }

    await finish(scrollTop({ duration: 100, offset: 50, onStart, onDone }))

    expect(window.scrollX).toBe(1000)
    expect(window.scrollY).toBe(50)
    expect(onStart).toHaveBeenCalledExactlyOnceWith(hookOptions)
    expect(onDone).toHaveBeenCalledExactlyOnceWith(hookOptions)
  })

  it('applies global offset only vertically and preserves horizontal scroll position', async () => {
    window.scroll(1000, 1500)
    setGlobalOptions({
      ...getGlobalOptions(),
      duration: 100,
      offset: 50
    })

    await finish(scrollTop())

    expect(window.scrollX).toBe(1000)
    expect(window.scrollY).toBe(50)
  })
})

describe('scrollBottom', () => {
  it('scrolls to the end of the page', async () => {
    await finish(scrollBottom({ duration: 100 }))

    expect(window.scrollY).toBe(maxScroll().y)
  })

  it('applies a negative offset from the maximum scroll position', async () => {
    await finish(scrollBottom({ duration: 100, offset: -100 }))

    expect(window.scrollY).toBe(maxScroll().y - 100)
  })

  it('passes the maximum scroll position to onStart and onDone', async () => {
    const onStart = vi.fn()
    const onDone = vi.fn()
    const hookOptions = {
      offset: 0,
      duration: 100,
      endPosition: { x: 0, y: maxScroll().y }
    }

    const scroll = scrollBottom({ duration: 100, onStart, onDone })

    expect(onStart).toHaveBeenCalledExactlyOnceWith(hookOptions)
    expect(onDone).not.toHaveBeenCalled()

    await finish(scroll)

    expect(onDone).toHaveBeenCalledExactlyOnceWith(hookOptions)
  })

  it('clamps endPosition to zero when the page is not scrollable', async () => {
    resetPage()

    const onStart = vi.fn()
    const onDone = vi.fn()
    const hookOptions = {
      offset: 0,
      duration: 100,
      endPosition: { x: 0, y: 0 }
    }

    await finish(scrollBottom({ duration: 100, onStart, onDone }))

    expect(window.scrollY).toBe(0)
    expect(onStart).toHaveBeenCalledExactlyOnceWith(hookOptions)
    expect(onDone).toHaveBeenCalledExactlyOnceWith(hookOptions)
  })

  it('preserves horizontal scroll position', async () => {
    window.scroll(1000, 0)

    const onStart = vi.fn()
    const onDone = vi.fn()
    const hookOptions = {
      offset: 0,
      duration: 100,
      endPosition: { x: 1000, y: maxScroll().y }
    }

    await finish(scrollBottom({ duration: 100, onStart, onDone }))

    expect(window.scrollX).toBe(1000)
    expect(window.scrollY).toBe(maxScroll().y)
    expect(onStart).toHaveBeenCalledExactlyOnceWith(hookOptions)
    expect(onDone).toHaveBeenCalledExactlyOnceWith(hookOptions)
  })

  it('applies offset only vertically and preserves horizontal scroll position', async () => {
    window.scroll(1000, 0)

    const onStart = vi.fn()
    const onDone = vi.fn()
    const hookOptions = {
      offset: -80,
      duration: 100,
      endPosition: { x: 1000, y: maxScroll().y }
    }

    await finish(scrollBottom({ duration: 100, offset: -80, onStart, onDone }))

    expect(window.scrollX).toBe(1000)
    expect(window.scrollY).toBe(maxScroll().y - 80)
    expect(onStart).toHaveBeenCalledExactlyOnceWith(hookOptions)
    expect(onDone).toHaveBeenCalledExactlyOnceWith(hookOptions)
  })

  it('applies global offset only vertically and preserves horizontal scroll position', async () => {
    window.scroll(1000, 0)
    setGlobalOptions({
      ...getGlobalOptions(),
      duration: 100,
      offset: -80
    })

    await finish(scrollBottom())

    expect(window.scrollX).toBe(1000)
    expect(window.scrollY).toBe(maxScroll().y - 80)
  })
})

describe('scrollLeft', () => {
  it('scrolls to the left of the page', async () => {
    window.scroll(1000, 0)

    await finish(scrollLeft({ duration: 100 }))

    expect(window.scrollX).toBe(0)
  })

  it('preserves vertical scroll position', async () => {
    window.scroll(1000, 1500)

    const onStart = vi.fn()
    const onDone = vi.fn()
    const hookOptions = {
      offset: 0,
      duration: 100,
      endPosition: { x: 0, y: 1500 }
    }

    await finish(scrollLeft({ duration: 100, onStart, onDone }))

    expect(window.scrollX).toBe(0)
    expect(window.scrollY).toBe(1500)
    expect(onStart).toHaveBeenCalledExactlyOnceWith(hookOptions)
    expect(onDone).toHaveBeenCalledExactlyOnceWith(hookOptions)
  })

  it('applies offset only horizontally and preserves vertical scroll position', async () => {
    window.scroll(1000, 1500)

    const onStart = vi.fn()
    const onDone = vi.fn()
    const hookOptions = {
      offset: 50,
      duration: 100,
      endPosition: { x: 0, y: 1500 }
    }

    await finish(scrollLeft({ duration: 100, offset: 50, onStart, onDone }))

    expect(window.scrollX).toBe(50)
    expect(window.scrollY).toBe(1500)
    expect(onStart).toHaveBeenCalledExactlyOnceWith(hookOptions)
    expect(onDone).toHaveBeenCalledExactlyOnceWith(hookOptions)
  })

  it('applies global offset only horizontally and preserves vertical scroll position', async () => {
    window.scroll(1000, 1500)
    setGlobalOptions({
      ...getGlobalOptions(),
      duration: 100,
      offset: 50
    })

    await finish(scrollLeft())

    expect(window.scrollX).toBe(50)
    expect(window.scrollY).toBe(1500)
  })
})

describe('scrollRight', () => {
  it('scrolls to the right of the page', async () => {
    await finish(scrollRight({ duration: 100 }))

    expect(window.scrollX).toBe(maxScroll().x)
  })

  it('applies a negative offset from the maximum scroll position', async () => {
    await finish(scrollRight({ duration: 100, offset: -100 }))

    expect(window.scrollX).toBe(maxScroll().x - 100)
  })

  it('passes the maximum scroll position to onStart and onDone', async () => {
    const onStart = vi.fn()
    const onDone = vi.fn()
    const hookOptions = {
      offset: 0,
      duration: 100,
      endPosition: { x: maxScroll().x, y: 0 }
    }

    const scroll = scrollRight({ duration: 100, onStart, onDone })

    expect(onStart).toHaveBeenCalledExactlyOnceWith(hookOptions)
    expect(onDone).not.toHaveBeenCalled()

    await finish(scroll)

    expect(onDone).toHaveBeenCalledExactlyOnceWith(hookOptions)
  })

  it('clamps endPosition to zero when the page is not scrollable', async () => {
    resetPage()

    const onStart = vi.fn()
    const onDone = vi.fn()
    const hookOptions = {
      offset: 0,
      duration: 100,
      endPosition: { x: 0, y: 0 }
    }

    await finish(scrollRight({ duration: 100, onStart, onDone }))

    expect(window.scrollX).toBe(0)
    expect(onStart).toHaveBeenCalledExactlyOnceWith(hookOptions)
    expect(onDone).toHaveBeenCalledExactlyOnceWith(hookOptions)
  })

  it('preserves vertical scroll position', async () => {
    window.scroll(0, 1500)

    const onStart = vi.fn()
    const onDone = vi.fn()
    const hookOptions = {
      offset: 0,
      duration: 100,
      endPosition: { x: maxScroll().x, y: 1500 }
    }

    await finish(scrollRight({ duration: 100, onStart, onDone }))

    expect(window.scrollX).toBe(maxScroll().x)
    expect(window.scrollY).toBe(1500)
    expect(onStart).toHaveBeenCalledExactlyOnceWith(hookOptions)
    expect(onDone).toHaveBeenCalledExactlyOnceWith(hookOptions)
  })

  it('applies offset only horizontally and preserves vertical scroll position', async () => {
    window.scroll(0, 1500)

    const onStart = vi.fn()
    const onDone = vi.fn()
    const hookOptions = {
      offset: -80,
      duration: 100,
      endPosition: { x: maxScroll().x, y: 1500 }
    }

    await finish(scrollRight({ duration: 100, offset: -80, onStart, onDone }))

    expect(window.scrollX).toBe(maxScroll().x - 80)
    expect(window.scrollY).toBe(1500)
    expect(onStart).toHaveBeenCalledExactlyOnceWith(hookOptions)
    expect(onDone).toHaveBeenCalledExactlyOnceWith(hookOptions)
  })

  it('applies global offset only horizontally and preserves vertical scroll position', async () => {
    window.scroll(0, 1500)
    setGlobalOptions({
      ...getGlobalOptions(),
      duration: 100,
      offset: -80
    })

    await finish(scrollRight())

    expect(window.scrollX).toBe(maxScroll().x - 80)
    expect(window.scrollY).toBe(1500)
  })
})
