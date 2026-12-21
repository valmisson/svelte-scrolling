import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import setGlobalOptions, { getGlobalOptions } from '#internal/globalOptions'
import {
  createNestedTarget,
  createPage,
  createTarget,
  resetGlobalOptions,
  resetPage,
  runAnimation,
  useFakeClock
} from '#test/helpers'
import scrollRef from './ScrollRef.js'
import scrollTo from './ScrollTo.js'

const createButton = (): HTMLButtonElement => {
  const button = document.createElement('button')

  document.body.append(button)

  return button
}

// Errors thrown by the click handler surface as unhandled rejections.
const nextUnhandledRejection = (): Promise<unknown> => {
  return new Promise(resolve => {
    const listener = (event: PromiseRejectionEvent) => {
      event.preventDefault()
      window.removeEventListener('unhandledrejection', listener)
      resolve(event.reason)
    }

    window.addEventListener('unhandledrejection', listener)
  })
}

describe('scrollTo', () => {
  let target: HTMLElement
  let ref: { destroy: () => void }

  beforeEach(() => {
    createPage()
    useFakeClock()
    target = createTarget(1200, 300)
    ref = scrollRef(target, 'section')
  })

  afterEach(() => {
    ref.destroy()
    vi.useRealTimers()
    resetGlobalOptions()
    resetPage()
  })

  it('throws without options', () => {
    expect(() => scrollTo(createButton(), '')).toThrow(
      'scrollTo require a options'
    )
  })

  it('throws without a reference', () => {
    expect(() => scrollTo(createButton(), { ref: '' })).toThrow(
      'scrollTo require a reference'
    )
  })

  it('sets the href of anchors', () => {
    const anchor = document.createElement('a')

    scrollTo(anchor, 'section')

    expect(anchor.getAttribute('href')).toBe('#section')
    expect(anchor.style.cursor).toBe('')
  })

  it('preserves valid id characters in the anchor href', () => {
    const anchor = document.createElement('a')

    scrollTo(anchor, 'about-us')

    expect(anchor.getAttribute('href')).toBe('#about-us')
  })

  it('throws when the reference is only a hash', () => {
    expect(() => scrollTo(createButton(), '#')).toThrow(
      'scrollTo require a reference'
    )
  })

  it('preserves non-ASCII-only ids in the anchor href', () => {
    const anchor = document.createElement('a')

    scrollTo(anchor, '#概要')

    expect(anchor.getAttribute('href')).toBe('#概要')
  })

  it('sets a pointer cursor on other elements', () => {
    const button = createButton()

    scrollTo(button, 'section')

    expect(button.style.cursor).toBe('pointer')
  })

  it('scrolls to the reference on click', async () => {
    const button = createButton()

    scrollTo(button, 'section')
    button.click()
    await runAnimation()

    expect(window.scrollX).toBe(300)
    expect(window.scrollY).toBe(1200)
  })

  it('scrolls accurately when CSS scroll-behavior is smooth', async () => {
    document.documentElement.style.scrollBehavior = 'smooth'

    const button = createButton()

    scrollTo(button, { ref: 'section', duration: 100 })
    button.click()
    await runAnimation()

    expect(window.scrollX).toBe(300)
    expect(window.scrollY).toBe(1200)
  })

  it('scrolls to a remaining reference after another scrollRef is destroyed', async () => {
    const otherTarget = createTarget(2000, 0)
    const otherRef = scrollRef(otherTarget, 'other')
    otherRef.destroy()

    const button = createButton()

    scrollTo(button, 'section')
    button.click()
    await runAnimation()

    expect(window.scrollX).toBe(300)
    expect(window.scrollY).toBe(1200)
  })

  it('scrolls to an element by id', async () => {
    const button = createButton()

    createTarget(2000, 0, 'other')
    scrollTo(button, { ref: 'other', duration: 100 })
    button.click()
    await runAnimation()

    expect(window.scrollY).toBe(2000)
  })

  it('scrolls to an element by a raw id with valid id characters', async () => {
    const button = createButton()

    createTarget(2000, 0, 'about-us')
    scrollTo(button, { ref: '#about-us', duration: 100 })
    button.click()
    await runAnimation()

    expect(window.scrollY).toBe(2000)
  })

  it('scrolls to an element by a non-ASCII-only id', async () => {
    const button = createButton()

    createTarget(2000, 0, '概要')
    scrollTo(button, { ref: '#概要', duration: 100 })
    button.click()
    await runAnimation()

    expect(window.scrollY).toBe(2000)
  })

  it('scrolls to a non-ASCII-only scrollRef reference with or without a leading hash', async () => {
    const nonAsciiTarget = createTarget(2000, 0)
    const nonAsciiRef = scrollRef(nonAsciiTarget, '概要')

    try {
      const button = createButton()

      scrollTo(button, { ref: '概要', duration: 100 })
      button.click()
      await runAnimation()

      expect(window.scrollY).toBe(2000)

      window.scroll(0, 0)

      const hashButton = createButton()

      scrollTo(hashButton, { ref: '#概要', duration: 100 })
      hashButton.click()
      await runAnimation()

      expect(window.scrollY).toBe(2000)
    } finally {
      nonAsciiRef.destroy()
    }
  })

  it('scrolls to a hash-prefixed non-ASCII-only scrollRef reference', async () => {
    const nonAsciiTarget = createTarget(2000, 0)
    const nonAsciiRef = scrollRef(nonAsciiTarget, '#概要')

    try {
      const button = createButton()

      scrollTo(button, { ref: '概要', duration: 100 })
      button.click()
      await runAnimation()

      expect(window.scrollY).toBe(2000)
    } finally {
      nonAsciiRef.destroy()
    }
  })

  it('scrolls to an element inside a positioned container', async () => {
    const button = createButton()

    createNestedTarget(1500, 200, 50, 40, 'nested')
    window.scroll(100, 300)
    scrollTo(button, { ref: 'nested', duration: 100 })
    button.click()
    await runAnimation()

    expect(window.scrollX).toBe(240)
    expect(window.scrollY).toBe(1550)
  })

  it('applies the given options', async () => {
    const button = createButton()

    scrollTo(button, { ref: 'section', duration: 100, offset: -100 })
    button.click()
    await runAnimation()

    expect(window.scrollY).toBe(1100)
  })

  it('uses the global options', async () => {
    const button = createButton()

    setGlobalOptions({ ...getGlobalOptions(), offset: -100 })
    scrollTo(button, 'section')
    button.click()
    await runAnimation()

    expect(window.scrollY).toBe(1100)
  })

  it('ignores explicit undefined options', async () => {
    const button = createButton()
    const onDone = vi.fn()

    setGlobalOptions({ ...getGlobalOptions(), offset: -100, onDone })
    scrollTo(button, {
      ref: 'section',
      duration: undefined,
      offset: undefined,
      easing: undefined,
      passive: undefined,
      onStart: undefined,
      onDone: undefined
    })
    button.click()
    await runAnimation()

    expect(window.scrollY).toBe(1100)
    expect(onDone).toHaveBeenCalledWith(
      expect.objectContaining({ duration: 500, offset: -100 })
    )
  })

  it('calls onStart before and onDone after the animation', async () => {
    const button = createButton()
    const onStart = vi.fn()
    const onDone = vi.fn()
    const hookOptions = {
      element: target,
      offset: 0,
      duration: 100,
      endPosition: { x: 300, y: 1200 }
    }

    scrollTo(button, { ref: 'section', duration: 100, onStart, onDone })
    button.click()

    expect(onStart).toHaveBeenCalledExactlyOnceWith(hookOptions)
    expect(onDone).not.toHaveBeenCalled()

    await runAnimation()

    expect(onDone).toHaveBeenCalledExactlyOnceWith(hookOptions)
  })

  it('prevents the default action of the click', async () => {
    const button = createButton()
    const event = new MouseEvent('click', { cancelable: true })

    scrollTo(button, 'section')
    button.dispatchEvent(event)
    await runAnimation()

    expect(event.defaultPrevented).toBe(true)
  })

  it('keeps the default action of the click when passive', async () => {
    const button = createButton()
    const event = new MouseEvent('click', { cancelable: true })

    scrollTo(button, { ref: 'section', passive: true })
    button.dispatchEvent(event)
    await runAnimation()

    expect(event.defaultPrevented).toBe(false)
  })

  it('does not scroll on touchstart', async () => {
    const button = createButton()
    const onStart = vi.fn()
    const event = new Event('touchstart', { cancelable: true })

    scrollTo(button, { ref: 'section', onStart })
    button.dispatchEvent(event)
    await runAnimation()

    expect(event.defaultPrevented).toBe(false)
    expect(onStart).not.toHaveBeenCalled()
    expect(window.scrollX).toBe(0)
    expect(window.scrollY).toBe(0)
  })

  it('scrolls only once on a tap when passive', async () => {
    const button = createButton()
    const onStart = vi.fn()
    const onDone = vi.fn()

    scrollTo(button, {
      ref: 'section',
      duration: 100,
      passive: true,
      onStart,
      onDone
    })
    button.dispatchEvent(new Event('touchstart', { cancelable: true }))
    button.click()
    await runAnimation()

    expect(onStart).toHaveBeenCalledTimes(1)
    expect(onDone).toHaveBeenCalledTimes(1)
    expect(window.scrollY).toBe(1200)
  })

  it('rejects when the reference is not found on click', async () => {
    const button = createButton()
    const rejection = nextUnhandledRejection()

    vi.spyOn(console, 'error').mockImplementation(() => {})
    scrollTo(button, 'missing')
    button.click()

    await expect(rejection).resolves.toEqual(
      new Error("Element reference 'missing' not found")
    )
  })

  it('stops listening when destroyed', async () => {
    const button = createButton()
    const onStart = vi.fn()

    scrollTo(button, { ref: 'section', onStart }).destroy()
    button.click()
    await runAnimation()

    expect(onStart).not.toHaveBeenCalled()
    expect(window.scrollY).toBe(0)
  })

  it('does not call onDone when interrupted by wheel', async () => {
    const button = createButton()
    const onStart = vi.fn()
    const onDone = vi.fn()

    scrollTo(button, { ref: 'section', duration: 500, onStart, onDone })
    button.click()
    vi.advanceTimersToNextFrame()

    const scrollSpy = vi.spyOn(window, 'scroll')

    window.dispatchEvent(new WheelEvent('wheel'))
    await runAnimation()

    expect(scrollSpy).not.toHaveBeenCalled()
    expect(onStart).toHaveBeenCalledTimes(1)
    expect(onDone).not.toHaveBeenCalled()
    expect(window.scrollY).toBeLessThan(1200)
  })

  it('does not call onDone when interrupted by touchstart', async () => {
    const button = createButton()
    const onStart = vi.fn()
    const onDone = vi.fn()

    scrollTo(button, { ref: 'section', duration: 500, onStart, onDone })
    button.click()
    vi.advanceTimersToNextFrame()

    const scrollSpy = vi.spyOn(window, 'scroll')

    window.dispatchEvent(new Event('touchstart'))
    await runAnimation()

    expect(scrollSpy).not.toHaveBeenCalled()
    expect(onStart).toHaveBeenCalledTimes(1)
    expect(onDone).not.toHaveBeenCalled()
    expect(window.scrollY).toBeLessThan(1200)
  })

  it('cancels an in-progress scroll when another element is clicked', async () => {
    createTarget(2000, 0, 'far')
    createTarget(500, 0, 'near')

    const firstButton = createButton()
    const secondButton = createButton()
    const firstOnStart = vi.fn()
    const firstOnDone = vi.fn()
    const secondOnStart = vi.fn()
    const secondOnDone = vi.fn()

    scrollTo(firstButton, {
      ref: 'far',
      duration: 500,
      onStart: firstOnStart,
      onDone: firstOnDone
    })
    scrollTo(secondButton, {
      ref: 'near',
      duration: 100,
      onStart: secondOnStart,
      onDone: secondOnDone
    })

    firstButton.click()
    vi.advanceTimersByTime(100)
    secondButton.click()

    await runAnimation()

    expect(window.scrollY).toBe(500)
    expect(firstOnStart).toHaveBeenCalledTimes(1)
    expect(firstOnDone).not.toHaveBeenCalled()
    expect(secondOnStart).toHaveBeenCalledTimes(1)
    expect(secondOnDone).toHaveBeenCalledTimes(1)
  })
})
