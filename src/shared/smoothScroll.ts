import type { Coord, SmoothOptions } from '#types/options'

const isFinished = (elapsed: number, duration: number): boolean => {
  return !Number.isFinite(duration) || duration <= 0 || elapsed >= duration
}

const currentPosition = (
  start: number,
  end: number,
  elapsed: number,
  duration: number,
  easing: (t: number) => number
): number => {
  if (isFinished(elapsed, duration)) return end

  return start + (end - start) * easing(elapsed / duration)
}

const addInterruptListeners = (listener: EventListener): void => {
  window.addEventListener('wheel', listener, { passive: true })
  window.addEventListener('touchstart', listener, { passive: true })
}

const removeInterruptListeners = (listener: EventListener): void => {
  window.removeEventListener('wheel', listener)
  window.removeEventListener('touchstart', listener)
}

let stopActiveAnimation: (() => void) | null = null

const smoothScroll = async (
  options: SmoothOptions,
  callback: (coord: Coord) => void
): Promise<boolean> => {
  stopActiveAnimation?.()

  return new Promise((resolve, reject) => {
    const { start, end, duration, easing } = options
    const clock = performance.now()
    let frameId = 0

    const stopAnimation = (): void => {
      stopActiveAnimation = null
      window.cancelAnimationFrame(frameId)
      removeInterruptListeners(stopAnimation)
      resolve(false)
    }

    const step = (): void => {
      try {
        const elapsed = Math.max(0, performance.now() - clock)
        const positionX = currentPosition(
          start.x,
          end.x,
          elapsed,
          duration,
          easing
        )
        const positionY = currentPosition(
          start.y,
          end.y,
          elapsed,
          duration,
          easing
        )

        callback({ x: positionX, y: positionY })

        if (stopActiveAnimation !== stopAnimation) return

        if (isFinished(elapsed, duration)) {
          stopActiveAnimation = null
          removeInterruptListeners(stopAnimation)
          resolve(true)
          return
        }

        frameId = window.requestAnimationFrame(step)
      } catch (error) {
        stopActiveAnimation = null
        removeInterruptListeners(stopAnimation)
        reject(error)
      }
    }

    stopActiveAnimation = stopAnimation
    addInterruptListeners(stopAnimation)

    frameId = window.requestAnimationFrame(step)
  })
}

export default smoothScroll
