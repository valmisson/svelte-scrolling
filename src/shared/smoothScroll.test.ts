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

  it('reports eased intermediate positions on each frame', async () => {
    const callback = vi.fn()
    const easing = vi.fn(linear)

    const done = smoothScroll(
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

    await runAnimation()
    await done
  })

  it('uses the easing function to compute positions', async () => {
    const callback = vi.fn()

    const done = smoothScroll(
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

    await runAnimation()
    await done
  })

  it('finishes a zero-duration scroll in one frame at the end', async () => {
    vi.spyOn(performance, 'now').mockReturnValue(0)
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
    vi.spyOn(performance, 'now')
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

  it('removes the wheel and touchstart listeners on normal completion', async () => {
    const addSpy = vi.spyOn(window, 'addEventListener')
    const removeSpy = vi.spyOn(window, 'removeEventListener')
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

    const wheelCall = addSpy.mock.calls.find(([type]) => type === 'wheel')
    const touchstartCall = addSpy.mock.calls.find(
      ([type]) => type === 'touchstart'
    )

    await runAnimation()
    const completed = await done

    expect(completed).toBe(true)
    expect(wheelCall?.[1]).toBeDefined()
    expect(wheelCall?.[2]).toEqual({ passive: true })
    expect(touchstartCall?.[1]).toBeDefined()
    expect(touchstartCall?.[2]).toEqual({ passive: true })
    expect(removeSpy).toHaveBeenCalledWith('wheel', wheelCall?.[1])
    expect(removeSpy).toHaveBeenCalledWith('touchstart', touchstartCall?.[1])
  })

  it('stops the animation on a wheel event', async () => {
    const addSpy = vi.spyOn(window, 'addEventListener')
    const removeSpy = vi.spyOn(window, 'removeEventListener')
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame')
    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame')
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

    const wheelCall = addSpy.mock.calls.find(([type]) => type === 'wheel')
    const touchstartCall = addSpy.mock.calls.find(
      ([type]) => type === 'touchstart'
    )

    expect(wheelCall?.[2]).toEqual({ passive: true })
    expect(touchstartCall?.[2]).toEqual({ passive: true })

    vi.advanceTimersToNextFrame()
    expect(callback).toHaveBeenCalledTimes(1)

    const pendingFrameId =
      rafSpy.mock.results[rafSpy.mock.results.length - 1]?.value

    window.dispatchEvent(new WheelEvent('wheel'))

    expect(cancelSpy).toHaveBeenCalledWith(pendingFrameId)
    expect(removeSpy).toHaveBeenCalledWith('wheel', wheelCall?.[1])
    expect(removeSpy).toHaveBeenCalledWith('touchstart', touchstartCall?.[1])
    await expect(done).resolves.toBe(false)

    vi.advanceTimersToNextFrame()
    vi.advanceTimersByTime(200)

    expect(callback).toHaveBeenCalledTimes(1)
    expect(callback).not.toHaveBeenCalledWith({ x: 200, y: 400 })
  })

  it('stops the animation on a touchstart event', async () => {
    const addSpy = vi.spyOn(window, 'addEventListener')
    const removeSpy = vi.spyOn(window, 'removeEventListener')
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame')
    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame')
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

    const wheelCall = addSpy.mock.calls.find(([type]) => type === 'wheel')
    const touchstartCall = addSpy.mock.calls.find(
      ([type]) => type === 'touchstart'
    )

    expect(wheelCall?.[2]).toEqual({ passive: true })
    expect(touchstartCall?.[2]).toEqual({ passive: true })

    vi.advanceTimersToNextFrame()
    expect(callback).toHaveBeenCalledTimes(1)

    const pendingFrameId =
      rafSpy.mock.results[rafSpy.mock.results.length - 1]?.value

    window.dispatchEvent(new Event('touchstart'))

    expect(cancelSpy).toHaveBeenCalledWith(pendingFrameId)
    expect(removeSpy).toHaveBeenCalledWith('wheel', wheelCall?.[1])
    expect(removeSpy).toHaveBeenCalledWith('touchstart', touchstartCall?.[1])
    await expect(done).resolves.toBe(false)

    vi.advanceTimersToNextFrame()
    vi.advanceTimersByTime(200)

    expect(callback).toHaveBeenCalledTimes(1)
    expect(callback).not.toHaveBeenCalledWith({ x: 200, y: 400 })
  })

  it('cancels an active animation when a new scroll starts', async () => {
    const addSpy = vi.spyOn(window, 'addEventListener')
    const removeSpy = vi.spyOn(window, 'removeEventListener')
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame')
    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame')
    const firstCallback = vi.fn()
    const secondCallback = vi.fn()

    const first = smoothScroll(
      {
        start: { x: 0, y: 0 },
        end: { x: 0, y: 2000 },
        duration: 500,
        easing: linear
      },
      firstCallback
    )

    const firstWheelListener = addSpy.mock.calls.find(
      ([type]) => type === 'wheel'
    )?.[1]
    const firstTouchstartListener = addSpy.mock.calls.find(
      ([type]) => type === 'touchstart'
    )?.[1]

    vi.advanceTimersToNextFrame()
    expect(firstCallback).toHaveBeenCalledTimes(1)

    const firstPendingFrameId =
      rafSpy.mock.results[rafSpy.mock.results.length - 1]?.value

    const second = smoothScroll(
      {
        start: { x: 0, y: 100 },
        end: { x: 0, y: 500 },
        duration: 100,
        easing: linear
      },
      secondCallback
    )

    expect(cancelSpy).toHaveBeenCalledWith(firstPendingFrameId)
    expect(removeSpy).toHaveBeenCalledWith('wheel', firstWheelListener)
    expect(removeSpy).toHaveBeenCalledWith(
      'touchstart',
      firstTouchstartListener
    )
    await expect(first).resolves.toBe(false)

    await runAnimation()

    await expect(second).resolves.toBe(true)
    expect(firstCallback).toHaveBeenCalledTimes(1)
    expect(secondCallback).toHaveBeenLastCalledWith({ x: 0, y: 500 })
  })

  it('does not schedule another frame if superseded inside the callback', async () => {
    const secondCallback = vi.fn()
    let second: Promise<boolean> | undefined

    const firstCallback = vi.fn(() => {
      second = smoothScroll(
        {
          start: { x: 0, y: 0 },
          end: { x: 0, y: 500 },
          duration: 100,
          easing: linear
        },
        secondCallback
      )
    })

    const first = smoothScroll(
      {
        start: { x: 0, y: 0 },
        end: { x: 0, y: 2000 },
        duration: 500,
        easing: linear
      },
      firstCallback
    )

    await runAnimation()

    await expect(first).resolves.toBe(false)
    await expect(second).resolves.toBe(true)
    expect(firstCallback).toHaveBeenCalledTimes(1)
    expect(secondCallback).toHaveBeenLastCalledWith({ x: 0, y: 500 })
  })

  it.each([Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY])(
    'finishes a non-finite duration (%s) in one frame at the end',
    async duration => {
      const callback = vi.fn()
      const easing = vi.fn(linear)

      const done = smoothScroll(
        {
          start: { x: 0, y: 0 },
          end: { x: 0, y: 500 },
          duration,
          easing
        },
        callback
      )

      vi.advanceTimersToNextFrame()

      await expect(done).resolves.toBe(true)
      expect(easing).not.toHaveBeenCalled()
      expect(callback).toHaveBeenCalledTimes(1)
      expect(callback).toHaveBeenLastCalledWith({ x: 0, y: 500 })
    }
  )

  it('clamps elapsed time to zero when the clock moves backwards', async () => {
    vi.spyOn(performance, 'now')
      .mockReturnValueOnce(1000)
      .mockReturnValueOnce(900)
      .mockReturnValue(1100)
    const callback = vi.fn()
    const easing = vi.fn(linear)

    const done = smoothScroll(
      {
        start: { x: 10, y: 20 },
        end: { x: 110, y: 220 },
        duration: 100,
        easing
      },
      callback
    )

    vi.advanceTimersToNextFrame()

    expect(easing).toHaveBeenCalledWith(0)
    expect(callback).toHaveBeenLastCalledWith({ x: 10, y: 20 })

    vi.advanceTimersToNextFrame()

    await expect(done).resolves.toBe(true)
    expect(callback).toHaveBeenCalledTimes(2)
    expect(callback).toHaveBeenLastCalledWith({ x: 110, y: 220 })
  })

  it('cleans up and rejects when easing throws', async () => {
    const addSpy = vi.spyOn(window, 'addEventListener')
    const removeSpy = vi.spyOn(window, 'removeEventListener')
    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame')
    const callback = vi.fn()
    const easing = vi.fn(() => {
      throw new Error('boom')
    })

    const done = smoothScroll(
      {
        start: { x: 0, y: 0 },
        end: { x: 0, y: 500 },
        duration: 100,
        easing
      },
      callback
    )

    const wheelCall = addSpy.mock.calls.find(([type]) => type === 'wheel')
    const touchstartCall = addSpy.mock.calls.find(
      ([type]) => type === 'touchstart'
    )

    const rejection = expect(done).rejects.toThrow('boom')

    vi.advanceTimersToNextFrame()

    await rejection
    expect(callback).not.toHaveBeenCalled()
    expect(removeSpy).toHaveBeenCalledWith('wheel', wheelCall?.[1])
    expect(removeSpy).toHaveBeenCalledWith('touchstart', touchstartCall?.[1])

    vi.advanceTimersByTime(200)
    expect(easing).toHaveBeenCalledTimes(1)

    cancelSpy.mockClear()

    const nextCallback = vi.fn()
    const next = smoothScroll(
      {
        start: { x: 0, y: 0 },
        end: { x: 0, y: 300 },
        duration: 100,
        easing: linear
      },
      nextCallback
    )

    expect(cancelSpy).not.toHaveBeenCalled()

    await runAnimation()
    await expect(next).resolves.toBe(true)
    expect(nextCallback).toHaveBeenLastCalledWith({ x: 0, y: 300 })
  })

  it('cleans up and rejects when callback throws', async () => {
    const addSpy = vi.spyOn(window, 'addEventListener')
    const removeSpy = vi.spyOn(window, 'removeEventListener')
    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame')
    const callback = vi.fn(() => {
      throw new Error('callback boom')
    })

    const done = smoothScroll(
      {
        start: { x: 0, y: 0 },
        end: { x: 0, y: 500 },
        duration: 100,
        easing: linear
      },
      callback
    )

    const wheelCall = addSpy.mock.calls.find(([type]) => type === 'wheel')
    const touchstartCall = addSpy.mock.calls.find(
      ([type]) => type === 'touchstart'
    )

    const rejection = expect(done).rejects.toThrow('callback boom')

    vi.advanceTimersToNextFrame()

    await rejection
    expect(removeSpy).toHaveBeenCalledWith('wheel', wheelCall?.[1])
    expect(removeSpy).toHaveBeenCalledWith('touchstart', touchstartCall?.[1])

    vi.advanceTimersByTime(200)
    expect(callback).toHaveBeenCalledTimes(1)

    cancelSpy.mockClear()

    const nextCallback = vi.fn()
    const next = smoothScroll(
      {
        start: { x: 0, y: 0 },
        end: { x: 0, y: 300 },
        duration: 100,
        easing: linear
      },
      nextCallback
    )

    expect(cancelSpy).not.toHaveBeenCalled()

    await runAnimation()
    await expect(next).resolves.toBe(true)
    expect(nextCallback).toHaveBeenLastCalledWith({ x: 0, y: 300 })
  })
})
