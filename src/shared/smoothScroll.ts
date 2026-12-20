import type { Coord, SmoothOptions } from '#types/options'

const currentPosition = (
  start: number,
  end: number,
  elapsed: number,
  duration: number,
  easing: (t: number) => number
): number => {
  if (duration <= 0 || elapsed >= duration) return end

  return start + (end - start) * easing(elapsed / duration)
}

const smoothScroll = async (
  options: SmoothOptions,
  callback: (coord: Coord) => void
): Promise<boolean> => {
  return new Promise(resolve => {
    const { start, end, duration, easing } = options
    const clock = Date.now()
    let frameId = 0

    const stopAnimation = (): void => {
      window.cancelAnimationFrame(frameId)
      window.removeEventListener('wheel', stopAnimation)
      resolve(false)
    }

    const step = (): void => {
      const elapsed = Date.now() - clock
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

      if (duration <= 0 || elapsed >= duration) {
        window.removeEventListener('wheel', stopAnimation)
        resolve(true)
        return
      }

      frameId = window.requestAnimationFrame(step)
    }

    window.addEventListener('wheel', stopAnimation)

    frameId = window.requestAnimationFrame(step)
  })
}

export default smoothScroll
