import type { Coord, GlobalOptions, ScrollAxis } from '#types/options'
import smoothScroll from './smoothScroll.js'

const scrolling = async (
  coord: Coord,
  options: GlobalOptions,
  axis?: ScrollAxis
): Promise<boolean> => {
  const { duration, easing, offset } = options

  const startY = window.scrollY
  const startX = window.scrollX
  const endX = axis === 'y' ? coord.x : coord.x + offset
  const endY = axis === 'x' ? coord.y : coord.y + offset

  return smoothScroll(
    {
      start: {
        x: startX,
        y: startY
      },
      end: {
        x: endX,
        y: endY
      },
      duration,
      easing
    },
    (coord: Coord) => {
      window.scroll({ left: coord.x, top: coord.y, behavior: 'instant' })
    }
  )
}

export default scrolling
