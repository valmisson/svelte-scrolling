import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  createPage,
  linear,
  resetPage,
  runAnimation,
  useFakeClock
} from '#test/helpers'
import scrolling from './scrolling.js'

describe('scrolling', () => {
  beforeEach(() => {
    createPage()
    useFakeClock()
  })

  afterEach(() => {
    vi.useRealTimers()
    resetPage()
  })

  it('scrolls the window to the given coordinates', async () => {
    window.scroll(100, 200)

    const done = scrolling(
      { x: 300, y: 1000 },
      { duration: 100, offset: 0, easing: linear }
    )

    await runAnimation()
    await done

    expect(window.scrollX).toBe(300)
    expect(window.scrollY).toBe(1000)
  })

  it('starts from the current scroll position', async () => {
    window.scroll(100, 200)

    const done = scrolling(
      { x: 300, y: 1000 },
      { duration: 100, offset: 0, easing: () => 0 }
    )

    vi.advanceTimersToNextFrame()

    expect(window.scrollX).toBe(100)
    expect(window.scrollY).toBe(200)

    await runAnimation()
    await done
  })

  it('adds the offset to the vertical position', async () => {
    const done = scrolling(
      { x: 0, y: 1000 },
      { duration: 100, offset: -100, easing: linear }
    )

    await runAnimation()
    await done

    expect(window.scrollY).toBe(900)
  })

  it('adds the offset to both axes when no axis restriction is passed', async () => {
    const done = scrolling(
      { x: 300, y: 1000 },
      { duration: 100, offset: -100, easing: linear }
    )

    await runAnimation()
    await done

    expect(window.scrollX).toBe(200)
    expect(window.scrollY).toBe(900)
  })

  it('applies the offset only to the vertical axis when axis is y', async () => {
    const done = scrolling(
      { x: 300, y: 1000 },
      { duration: 100, offset: -100, easing: linear },
      'y'
    )

    await runAnimation()
    await done

    expect(window.scrollX).toBe(300)
    expect(window.scrollY).toBe(900)
  })

  it('applies the offset only to the horizontal axis when axis is x', async () => {
    const done = scrolling(
      { x: 300, y: 1000 },
      { duration: 100, offset: -100, easing: linear },
      'x'
    )

    await runAnimation()
    await done

    expect(window.scrollX).toBe(200)
    expect(window.scrollY).toBe(1000)
  })

  it('resolves to false and stops scrolling on a wheel event', async () => {
    const done = scrolling(
      { x: 300, y: 1000 },
      { duration: 100, offset: 0, easing: linear }
    )

    vi.advanceTimersToNextFrame()

    const scrollSpy = vi.spyOn(window, 'scroll')

    window.dispatchEvent(new WheelEvent('wheel'))

    await expect(done).resolves.toBe(false)
    await runAnimation()

    expect(scrollSpy).not.toHaveBeenCalled()
    expect(window.scrollY).toBeLessThan(1000)
  })
})
