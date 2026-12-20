import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { linear, runAnimation, useFakeClock } from '#test/helpers'
import smoothScroll from './smoothScroll.js'

describe('smoothScroll', () => {
  beforeEach(() => {
    useFakeClock()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('reports eased intermediate positions on each frame', () => {
    const callback = vi.fn()
    const easing = vi.fn(linear)

    smoothScroll(
      {
        start: { x: 0, y: 100 },
        end: { x: 200, y: 500 },
        duration: 100,
        easing
      },
      callback
    )

    vi.advanceTimersToNextFrame()

    const progress: number = easing.mock.lastCall![0]

    expect(progress).toBeGreaterThan(0)
    expect(progress).toBeLessThan(1)
    expect(callback).toHaveBeenLastCalledWith({
      x: 200 * progress,
      y: 100 + 400 * progress
    })
  })

  it('uses the easing function to compute positions', () => {
    const callback = vi.fn()

    smoothScroll(
      {
        start: { x: 0, y: 0 },
        end: { x: 200, y: 400 },
        duration: 100,
        easing: () => 0.5
      },
      callback
    )

    vi.advanceTimersToNextFrame()

    expect(callback).toHaveBeenLastCalledWith({ x: 100, y: 200 })
  })

  it('finishes a zero-duration scroll in one frame at the end', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(0)
    const callback = vi.fn()

    const done = smoothScroll(
      {
        start: { x: 0, y: 0 },
        end: { x: 0, y: 500 },
        duration: 0,
        easing: linear
      },
      callback
    )

    vi.advanceTimersToNextFrame()

    await runAnimation()
    await done

    expect(callback).toHaveBeenCalledTimes(1)
    expect(callback).toHaveBeenLastCalledWith({ x: 0, y: 500 })
  })

  it('finishes on the frame where elapsed equals the duration', async () => {
    vi.spyOn(Date, 'now')
      .mockReturnValueOnce(0)
      .mockReturnValueOnce(50)
      .mockReturnValue(100)
    const callback = vi.fn()

    const done = smoothScroll(
      {
        start: { x: 0, y: 0 },
        end: { x: 0, y: 400 },
        duration: 100,
        easing: linear
      },
      callback
    )

    vi.advanceTimersToNextFrame()
    expect(callback).toHaveBeenLastCalledWith({ x: 0, y: 200 })

    vi.advanceTimersToNextFrame()
    await runAnimation()
    await done

    expect(callback).toHaveBeenCalledTimes(2)
    expect(callback).toHaveBeenLastCalledWith({ x: 0, y: 400 })
  })

  it('resolves at the end position after the duration', async () => {
    const callback = vi.fn()

    const done = smoothScroll(
      {
        start: { x: 0, y: 0 },
        end: { x: 200, y: 400 },
        duration: 100,
        easing: linear
      },
      callback
    )

    await runAnimation()
    await done

    expect(callback).toHaveBeenLastCalledWith({ x: 200, y: 400 })
  })

  it('stops the animation on a wheel event', () => {
    const callback = vi.fn()

    smoothScroll(
      {
        start: { x: 0, y: 0 },
        end: { x: 200, y: 400 },
        duration: 100,
        easing: linear
      },
      callback
    )

    vi.advanceTimersToNextFrame()
    window.dispatchEvent(new WheelEvent('wheel'))
    // The frame scheduled before the event still runs.
    vi.advanceTimersToNextFrame()

    const calls = callback.mock.calls.length

    vi.advanceTimersByTime(200)

    expect(callback).toHaveBeenCalledTimes(calls)
    expect(callback).not.toHaveBeenCalledWith({ x: 200, y: 400 })
  })
})
