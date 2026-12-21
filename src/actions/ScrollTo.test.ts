import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import setGlobalOptions, { getGlobalOptions } from '#internal/globalOptions'
import {
  createNestedTarget,
  createPage,
  createTarget,
  linear,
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

const createAnchor = (): HTMLAnchorElement => {
  const anchor = document.createElement('a')

  document.body.append(anchor)

  return anchor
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

  it('updates when global options change after mount', async () => {
    const button = createButton()
    const easing = vi.fn(linear)
    const onStart = vi.fn()
    const onDone = vi.fn()
    const action = scrollTo(button, 'section')
    const addListenerSpy = vi.spyOn(button, 'addEventListener')
    const removeListenerSpy = vi.spyOn(button, 'removeEventListener')

    try {
      setGlobalOptions({
        offset: -100,
        duration: 100,
        easing,
        onStart,
        onDone,
        passive: true
      })

      expect(removeListenerSpy).toHaveBeenCalledWith(
        'click',
        expect.any(Function)
      )
      expect(addListenerSpy).toHaveBeenCalledWith(
        'click',
        expect.any(Function),
        { passive: true }
      )

      const passiveEvent = new MouseEvent('click', { cancelable: true })
      button.dispatchEvent(passiveEvent)
      await runAnimation()

      const expectedHookOptions = expect.objectContaining({
        element: target,
        offset: -100,
        duration: 100,
        endPosition: { x: 300, y: 1200 }
      })

      expect(passiveEvent.defaultPrevented).toBe(false)
      expect(window.scrollY).toBe(1100)
      expect(easing).toHaveBeenCalled()
      expect(onStart).toHaveBeenCalledExactlyOnceWith(expectedHookOptions)
      expect(onDone).toHaveBeenCalledExactlyOnceWith(expectedHookOptions)

      addListenerSpy.mockClear()
      removeListenerSpy.mockClear()

      setGlobalOptions({ passive: false })

      expect(removeListenerSpy).toHaveBeenCalledWith(
        'click',
        expect.any(Function)
      )
      expect(addListenerSpy).toHaveBeenCalledWith(
        'click',
        expect.any(Function),
        { passive: false }
      )

      const activeEvent = new MouseEvent('click', { cancelable: true })
      button.dispatchEvent(activeEvent)
      await runAnimation()

      expect(activeEvent.defaultPrevented).toBe(true)
    } finally {
      action.destroy()
    }
  })

  it('does not re-register the click listener when passive is unchanged', () => {
    const button = createButton()
    const action = scrollTo(button, 'section')
    const addListenerSpy = vi.spyOn(button, 'addEventListener')
    const removeListenerSpy = vi.spyOn(button, 'removeEventListener')

    try {
      setGlobalOptions({ offset: -50, duration: 200 })

      expect(addListenerSpy).not.toHaveBeenCalled()
      expect(removeListenerSpy).not.toHaveBeenCalled()
    } finally {
      action.destroy()
    }
  })

  it('keeps per-action options over updated global options', async () => {
    const button = createButton()
    const localEasing = vi.fn(linear)
    const localOnStart = vi.fn()
    const localOnDone = vi.fn()
    const globalEasing = vi.fn(linear)
    const globalOnStart = vi.fn()
    const globalOnDone = vi.fn()
    const action = scrollTo(button, {
      ref: 'section',
      duration: 100,
      offset: -50,
      easing: localEasing,
      passive: false,
      onStart: localOnStart,
      onDone: localOnDone
    })
    const addListenerSpy = vi.spyOn(button, 'addEventListener')
    const removeListenerSpy = vi.spyOn(button, 'removeEventListener')

    try {
      setGlobalOptions({
        duration: 300,
        offset: -200,
        easing: globalEasing,
        passive: true,
        onStart: globalOnStart,
        onDone: globalOnDone
      })

      expect(addListenerSpy).not.toHaveBeenCalled()
      expect(removeListenerSpy).not.toHaveBeenCalled()

      const event = new MouseEvent('click', { cancelable: true })
      button.dispatchEvent(event)
      await runAnimation()

      const expectedHookOptions = expect.objectContaining({
        element: target,
        duration: 100,
        offset: -50,
        endPosition: { x: 300, y: 1200 }
      })

      expect(event.defaultPrevented).toBe(true)
      expect(window.scrollY).toBe(1150)
      expect(localEasing).toHaveBeenCalled()
      expect(localOnStart).toHaveBeenCalledExactlyOnceWith(expectedHookOptions)
      expect(localOnDone).toHaveBeenCalledExactlyOnceWith(expectedHookOptions)
      expect(globalEasing).not.toHaveBeenCalled()
      expect(globalOnStart).not.toHaveBeenCalled()
      expect(globalOnDone).not.toHaveBeenCalled()
    } finally {
      action.destroy()
    }
  })

  it('falls back to updated global options for explicit undefined options', async () => {
    const button = createButton()
    const updatedEasing = vi.fn(linear)
    const updatedOnStart = vi.fn()
    const updatedOnDone = vi.fn()
    const action = scrollTo(button, {
      ref: 'section',
      duration: undefined,
      offset: undefined,
      easing: undefined,
      passive: undefined,
      onStart: undefined,
      onDone: undefined
    })

    try {
      setGlobalOptions({
        duration: 100,
        offset: -100,
        easing: updatedEasing,
        passive: true,
        onStart: updatedOnStart,
        onDone: updatedOnDone
      })

      const event = new MouseEvent('click', { cancelable: true })
      button.dispatchEvent(event)
      await runAnimation()

      const expectedHookOptions = expect.objectContaining({
        element: target,
        duration: 100,
        offset: -100,
        endPosition: { x: 300, y: 1200 }
      })

      expect(event.defaultPrevented).toBe(false)
      expect(window.scrollY).toBe(1100)
      expect(updatedEasing).toHaveBeenCalled()
      expect(updatedOnStart).toHaveBeenCalledExactlyOnceWith(
        expectedHookOptions
      )
      expect(updatedOnDone).toHaveBeenCalledExactlyOnceWith(expectedHookOptions)
    } finally {
      action.destroy()
    }
  })

  it('unsubscribes from global options when destroyed', async () => {
    const button = createButton()
    const onStart = vi.fn()
    const action = scrollTo(button, 'section')

    action.destroy()

    const addListenerSpy = vi.spyOn(button, 'addEventListener')
    const removeListenerSpy = vi.spyOn(button, 'removeEventListener')

    setGlobalOptions({ passive: true, offset: -100, onStart })

    expect(addListenerSpy).not.toHaveBeenCalled()
    expect(removeListenerSpy).not.toHaveBeenCalled()

    button.click()
    await runAnimation()

    expect(onStart).not.toHaveBeenCalled()
    expect(window.scrollY).toBe(0)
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

  it.each([
    ['ctrlKey', { ctrlKey: true }],
    ['metaKey', { metaKey: true }],
    ['shiftKey', { shiftKey: true }],
    ['altKey', { altKey: true }],
    ['middle button', { button: 1 }],
    ['secondary button', { button: 2 }]
  ])(
    'leaves %s clicks on anchor elements to the browser',
    async (_, eventInit) => {
      const anchor = createAnchor()
      const onStart = vi.fn()
      const onDone = vi.fn()
      const action = scrollTo(anchor, {
        ref: 'section',
        duration: 100,
        onStart,
        onDone
      })

      try {
        const event = new MouseEvent('click', {
          cancelable: true,
          ...eventInit
        })

        anchor.dispatchEvent(event)
        await runAnimation()

        expect(event.defaultPrevented).toBe(false)
        expect(onStart).not.toHaveBeenCalled()
        expect(onDone).not.toHaveBeenCalled()
        expect(window.scrollX).toBe(0)
        expect(window.scrollY).toBe(0)
      } finally {
        action.destroy()
      }
    }
  )

  it('handles normal primary clicks on anchor elements', async () => {
    const anchor = createAnchor()
    const onStart = vi.fn()
    const onDone = vi.fn()
    const action = scrollTo(anchor, {
      ref: 'section',
      duration: 100,
      onStart,
      onDone
    })

    try {
      const event = new MouseEvent('click', { cancelable: true, button: 0 })

      anchor.dispatchEvent(event)
      await runAnimation()

      expect(event.defaultPrevented).toBe(true)
      expect(onStart).toHaveBeenCalledTimes(1)
      expect(onDone).toHaveBeenCalledTimes(1)
      expect(window.scrollX).toBe(300)
      expect(window.scrollY).toBe(1200)
    } finally {
      action.destroy()
    }
  })

  it('still scrolls on modifier clicks for non-anchor elements', async () => {
    const button = createButton()
    const onStart = vi.fn()
    const onDone = vi.fn()
    const action = scrollTo(button, {
      ref: 'section',
      duration: 100,
      onStart,
      onDone
    })

    try {
      const event = new MouseEvent('click', {
        cancelable: true,
        ctrlKey: true
      })

      button.dispatchEvent(event)
      await runAnimation()

      expect(event.defaultPrevented).toBe(true)
      expect(onStart).toHaveBeenCalledTimes(1)
      expect(onDone).toHaveBeenCalledTimes(1)
      expect(window.scrollX).toBe(300)
      expect(window.scrollY).toBe(1200)
    } finally {
      action.destroy()
    }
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

  it('updates the target reference from string to string', async () => {
    const otherTarget = createTarget(2000, 100)
    const otherRef = scrollRef(otherTarget, 'other')
    const button = createButton()
    const action = scrollTo(button, 'section')

    try {
      action.update('other')

      expect(button.hasAttribute('href')).toBe(false)

      button.click()
      await runAnimation()

      expect(window.scrollX).toBe(100)
      expect(window.scrollY).toBe(2000)
    } finally {
      action.destroy()
      otherRef.destroy()
    }
  })

  it('updates from string to object options', async () => {
    const otherTarget = createTarget(2000, 200)
    const otherRef = scrollRef(otherTarget, 'other')
    const easing = vi.fn(linear)
    const onStart = vi.fn()
    const onDone = vi.fn()
    const button = createButton()
    const action = scrollTo(button, 'section')

    try {
      action.update({
        ref: 'other',
        offset: -100,
        duration: 100,
        easing,
        onStart,
        onDone,
        passive: true
      })

      const event = new MouseEvent('click', { cancelable: true })
      button.dispatchEvent(event)
      await runAnimation()

      const expectedHookOptions = {
        element: otherTarget,
        offset: -100,
        duration: 100,
        endPosition: { x: 200, y: 2000 }
      }

      expect(event.defaultPrevented).toBe(false)
      expect(window.scrollX).toBe(100)
      expect(window.scrollY).toBe(1900)
      expect(easing).toHaveBeenCalled()
      expect(onStart).toHaveBeenCalledExactlyOnceWith(expectedHookOptions)
      expect(onDone).toHaveBeenCalledExactlyOnceWith(expectedHookOptions)
    } finally {
      action.destroy()
      otherRef.destroy()
    }
  })

  it('replaces previous object options with current global defaults on object update', async () => {
    const otherTarget = createTarget(2000, 0)
    const otherRef = scrollRef(otherTarget, 'other')
    const oldEasing = vi.fn(linear)
    const oldOnStart = vi.fn()
    const oldOnDone = vi.fn()
    const globalEasing = vi.fn(linear)
    const globalOnStart = vi.fn()
    const globalOnDone = vi.fn()
    const button = createButton()
    const action = scrollTo(button, {
      ref: 'section',
      offset: -100,
      duration: 200,
      easing: oldEasing,
      passive: true,
      onStart: oldOnStart,
      onDone: oldOnDone
    })

    try {
      setGlobalOptions({
        offset: -20,
        duration: 100,
        easing: globalEasing,
        passive: false,
        onStart: globalOnStart,
        onDone: globalOnDone
      })

      action.update({ ref: 'other' })

      const event = new MouseEvent('click', { cancelable: true })
      button.dispatchEvent(event)
      await runAnimation()

      const expectedHookOptions = {
        element: otherTarget,
        offset: -20,
        duration: 100,
        endPosition: { x: 0, y: 2000 }
      }

      expect(event.defaultPrevented).toBe(true)
      expect(window.scrollY).toBe(1980)
      expect(oldEasing).not.toHaveBeenCalled()
      expect(oldOnStart).not.toHaveBeenCalled()
      expect(oldOnDone).not.toHaveBeenCalled()
      expect(globalEasing).toHaveBeenCalled()
      expect(globalOnStart).toHaveBeenCalledExactlyOnceWith(expectedHookOptions)
      expect(globalOnDone).toHaveBeenCalledExactlyOnceWith(expectedHookOptions)
    } finally {
      action.destroy()
      otherRef.destroy()
    }
  })

  it('clears previous object options when updated to a string reference', async () => {
    const otherTarget = createTarget(2000, 0)
    const otherRef = scrollRef(otherTarget, 'other')
    const oldEasing = vi.fn(linear)
    const oldOnStart = vi.fn()
    const oldOnDone = vi.fn()
    const globalEasing = vi.fn(linear)
    const globalOnStart = vi.fn()
    const globalOnDone = vi.fn()
    const button = createButton()
    const action = scrollTo(button, {
      ref: 'section',
      offset: -100,
      duration: 200,
      easing: oldEasing,
      passive: true,
      onStart: oldOnStart,
      onDone: oldOnDone
    })
    const addListenerSpy = vi.spyOn(button, 'addEventListener')
    const removeListenerSpy = vi.spyOn(button, 'removeEventListener')

    try {
      setGlobalOptions({
        offset: -50,
        duration: 100,
        easing: globalEasing,
        passive: false,
        onStart: globalOnStart,
        onDone: globalOnDone
      })

      addListenerSpy.mockClear()
      removeListenerSpy.mockClear()

      action.update('other')

      expect(removeListenerSpy).toHaveBeenCalledWith(
        'click',
        expect.any(Function)
      )
      expect(addListenerSpy).toHaveBeenCalledWith(
        'click',
        expect.any(Function),
        { passive: false }
      )

      const event = new MouseEvent('click', { cancelable: true })
      button.dispatchEvent(event)
      await runAnimation()

      const expectedHookOptions = {
        element: otherTarget,
        offset: -50,
        duration: 100,
        endPosition: { x: 0, y: 2000 }
      }

      expect(event.defaultPrevented).toBe(true)
      expect(window.scrollY).toBe(1950)
      expect(oldEasing).not.toHaveBeenCalled()
      expect(oldOnStart).not.toHaveBeenCalled()
      expect(oldOnDone).not.toHaveBeenCalled()
      expect(globalEasing).toHaveBeenCalled()
      expect(globalOnStart).toHaveBeenCalledExactlyOnceWith(expectedHookOptions)
      expect(globalOnDone).toHaveBeenCalledExactlyOnceWith(expectedHookOptions)
    } finally {
      action.destroy()
      otherRef.destroy()
    }
  })

  it('updates href on anchor elements for string and object updates', () => {
    const anchor = document.createElement('a')
    const action = scrollTo(anchor, 'section')

    try {
      expect(anchor.getAttribute('href')).toBe('#section')

      action.update('#about-us')
      expect(anchor.getAttribute('href')).toBe('#about-us')

      action.update({ ref: '#概要' })
      expect(anchor.getAttribute('href')).toBe('#概要')
    } finally {
      action.destroy()
    }
  })

  it('re-registers the click listener only when effective passive changes on update', async () => {
    const button = createButton()
    const action = scrollTo(button, 'section')
    const addListenerSpy = vi.spyOn(button, 'addEventListener')
    const removeListenerSpy = vi.spyOn(button, 'removeEventListener')

    try {
      action.update({ ref: 'section', offset: -50, passive: false })

      expect(addListenerSpy).not.toHaveBeenCalled()
      expect(removeListenerSpy).not.toHaveBeenCalled()

      action.update({ ref: 'section', passive: true })

      expect(removeListenerSpy).toHaveBeenCalledWith(
        'click',
        expect.any(Function)
      )
      expect(addListenerSpy).toHaveBeenCalledWith(
        'click',
        expect.any(Function),
        { passive: true }
      )

      const passiveEvent = new MouseEvent('click', { cancelable: true })
      button.dispatchEvent(passiveEvent)
      await runAnimation()

      expect(passiveEvent.defaultPrevented).toBe(false)

      addListenerSpy.mockClear()
      removeListenerSpy.mockClear()

      action.update({ ref: 'section', passive: false })

      expect(removeListenerSpy).toHaveBeenCalledWith(
        'click',
        expect.any(Function)
      )
      expect(addListenerSpy).toHaveBeenCalledWith(
        'click',
        expect.any(Function),
        { passive: false }
      )

      const activeEvent = new MouseEvent('click', { cancelable: true })
      button.dispatchEvent(activeEvent)
      await runAnimation()

      expect(activeEvent.defaultPrevented).toBe(true)
    } finally {
      action.destroy()
    }
  })

  it('syncs updated options with subsequent global option changes', async () => {
    const otherTarget = createTarget(2000, 0)
    const otherRef = scrollRef(otherTarget, 'other')
    const localOnStart = vi.fn()
    const globalOnStart = vi.fn()
    const globalOnDone = vi.fn()
    const button = createButton()
    const action = scrollTo(button, 'section')

    try {
      action.update({
        ref: 'other',
        offset: -80,
        duration: undefined,
        onStart: localOnStart
      })

      setGlobalOptions({
        offset: -200,
        duration: 100,
        onStart: globalOnStart,
        onDone: globalOnDone
      })

      button.click()
      await runAnimation()

      const expectedHookOptions = {
        element: otherTarget,
        offset: -80,
        duration: 100,
        endPosition: { x: 0, y: 2000 }
      }

      expect(window.scrollY).toBe(1920)
      expect(localOnStart).toHaveBeenCalledExactlyOnceWith(expectedHookOptions)
      expect(globalOnStart).not.toHaveBeenCalled()
      expect(globalOnDone).toHaveBeenCalledExactlyOnceWith(expectedHookOptions)
    } finally {
      action.destroy()
      otherRef.destroy()
    }
  })

  it('throws on invalid updates without changing previous behavior', async () => {
    const anchor = document.createElement('a')
    document.body.append(anchor)

    const action = scrollTo(anchor, {
      ref: 'section',
      offset: -100,
      duration: 100,
      passive: true
    })
    const addListenerSpy = vi.spyOn(anchor, 'addEventListener')
    const removeListenerSpy = vi.spyOn(anchor, 'removeEventListener')

    try {
      expect(() => action.update('')).toThrow('scrollTo require a options')
      expect(() => action.update({ ref: '' })).toThrow(
        'scrollTo require a reference'
      )
      expect(() => action.update('#')).toThrow('scrollTo require a reference')
      expect(() => action.update({ ref: '#' })).toThrow(
        'scrollTo require a reference'
      )

      expect(anchor.getAttribute('href')).toBe('#section')
      expect(addListenerSpy).not.toHaveBeenCalled()
      expect(removeListenerSpy).not.toHaveBeenCalled()

      const event = new MouseEvent('click', { cancelable: true })
      anchor.dispatchEvent(event)
      await runAnimation()

      expect(event.defaultPrevented).toBe(false)
      expect(window.scrollY).toBe(1100)
    } finally {
      action.destroy()
    }
  })

  it('cleans up listener and global subscription when destroyed after update', async () => {
    const button = createButton()
    const onStart = vi.fn()
    const action = scrollTo(button, 'section')

    action.update({ ref: 'section', passive: true })
    action.destroy()

    const addListenerSpy = vi.spyOn(button, 'addEventListener')
    const removeListenerSpy = vi.spyOn(button, 'removeEventListener')

    setGlobalOptions({ passive: false, offset: -100, onStart })

    expect(addListenerSpy).not.toHaveBeenCalled()
    expect(removeListenerSpy).not.toHaveBeenCalled()

    button.click()
    await runAnimation()

    expect(onStart).not.toHaveBeenCalled()
    expect(window.scrollY).toBe(0)
  })

  it('scrolls to a target whose scrollRef was updated', async () => {
    const movedTarget = createTarget(1800, 200)
    const movedRef = scrollRef(movedTarget, 'oldname')
    const button = createButton()
    const action = scrollTo(button, { ref: 'newname', duration: 100 })

    try {
      movedRef.update('newname')
      button.click()
      await runAnimation()

      expect(window.scrollX).toBe(200)
      expect(window.scrollY).toBe(1800)
    } finally {
      action.destroy()
      movedRef.destroy()
    }
  })
})
